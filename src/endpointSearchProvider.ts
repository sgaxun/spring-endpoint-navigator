import * as vscode from 'vscode';
import { SpringControllerParser, SpringEndpoint } from './springControllerParser';
import { EndpointCache } from './endpointCache';
import { searchEndpoints } from './endpointSearch';
import { formatEndpointDescription } from './endpointPresentation';

interface EndpointQuickPickItem extends vscode.QuickPickItem {
    endpoint: SpringEndpoint;
}

export class EndpointSearchProvider {
    private parser: SpringControllerParser;
    private cache: EndpointCache;
    private endpoints: SpringEndpoint[] = [];

    constructor(parser: SpringControllerParser, cache: EndpointCache) {
        this.parser = parser;
        this.cache = cache;
    }

    async initializeCache(): Promise<void> {
        try {
            const cachedEndpoints = this.cache.getEndpoints();
            if (cachedEndpoints) {
                this.endpoints = cachedEndpoints;
                console.log(`Loaded ${this.endpoints.length} endpoints from cache`);
            } else {
                await this.refreshEndpoints();
            }
        } catch (error) {
            console.error('Error initializing cache:', error);
            await this.refreshEndpoints();
        }
    }

    async refreshEndpoints(showProgress: boolean = true): Promise<void> {
        try {
            if (showProgress) {
                await vscode.window.withProgress({
                    location: vscode.ProgressLocation.Notification,
                    title: "Spring Endpoint Navigator",
                    cancellable: false
                }, async (progress) => {
                    progress.report({ increment: 0, message: "Scanning for Spring controllers..." });

                    this.endpoints = await this.parser.scanControllers();
                    this.cache.setEndpoints(this.endpoints);

                    progress.report({ increment: 100, message: `Found ${this.endpoints.length} endpoints` });

                    setTimeout(() => {
                        progress.report({ increment: 100, message: "" });
                    }, 2000);
                });
            } else {
                // Background scan without progress notification
                this.endpoints = await this.parser.scanControllers();
                this.cache.setEndpoints(this.endpoints);
                console.log(`Background scan completed: found ${this.endpoints.length} endpoints`);
            }
        } catch (error) {
            console.error('Error refreshing endpoints:', error);
            if (showProgress) {
                vscode.window.showErrorMessage('Failed to scan Spring controllers');
            }
        }
    }

    async showEndpointSearch(): Promise<void> {
        if (this.endpoints.length === 0) {
            vscode.window.showInformationMessage('No Spring endpoints found. Scanning for controllers...');
            await this.refreshEndpoints();
        }

        if (this.endpoints.length === 0) {
            vscode.window.showWarningMessage('No Spring endpoints found in the workspace');
            return;
        }

        const quickPick = vscode.window.createQuickPick<EndpointQuickPickItem>();
        const locale = vscode.env.language;

        // Set title based on user's language
        if (locale.startsWith('zh')) {
            quickPick.title = 'Spring 端点导航器';
        } else {
            quickPick.title = 'Spring Endpoint Navigator';
        }

        // Set placeholder based on user's language
        if (locale.startsWith('zh')) {
            quickPick.placeholder = '输入URL进行搜索 (例如: /api/users, /example/*/list)';
        } else {
            quickPick.placeholder = 'Enter URL to search (e.g., /api/users, /example/*/list)';
        }
        quickPick.matchOnDescription = true;
        quickPick.matchOnDetail = true;

        const allItems = this.createQuickPickItems(this.endpoints);
        quickPick.items = allItems;

        quickPick.onDidChangeValue(async (value: string) => {
            if (value.trim() === '') {
                quickPick.items = allItems;
                return;
            }

            const filteredItems = this.fuzzySearchEndpoints(value);
            quickPick.items = filteredItems;
        });

        quickPick.onDidAccept(async () => {
            const selectedItem = quickPick.selectedItems[0] as EndpointQuickPickItem;
            if (selectedItem) {
                await this.navigateToEndpoint(selectedItem.endpoint);
                quickPick.hide();
            }
        });

        quickPick.onDidHide(() => {
            quickPick.dispose();
        });

        quickPick.show();
    }

    private createQuickPickItems(endpoints: SpringEndpoint[]): EndpointQuickPickItem[] {
        return endpoints.map(endpoint => {
            return {
                label: `${endpoint.method} ${endpoint.url}`,
                description: formatEndpointDescription(endpoint),
                detail: `${endpoint.fileName}:${endpoint.lineNumber}`,
                endpoint: endpoint
            };
        });
    }

    private fuzzySearchEndpoints(searchText: string): EndpointQuickPickItem[] {
        return this.createQuickPickItems(searchEndpoints(this.endpoints, searchText));
    }

    private async navigateToEndpoint(endpoint: SpringEndpoint): Promise<void> {
        try {
            // Check if the file exists
            const document = await vscode.workspace.openTextDocument(endpoint.filePath);

            // Open the file
            const editor = await vscode.window.showTextDocument(document);

            // Navigate to the specific line
            const line = endpoint.lineNumber - 1; // Lines are 0-indexed in VS Code
            const position = new vscode.Position(line, 0);

            // Move cursor to the line
            editor.selection = new vscode.Selection(position, position);

            // Reveal the line in the editor
            editor.revealRange(
                new vscode.Range(position, position),
                vscode.TextEditorRevealType.InCenter
            );

            // Show success message
            vscode.window.setStatusBarMessage(
                `Navigated to ${endpoint.method} ${endpoint.url} in ${endpoint.controllerClass}`,
                3000
            );

        } catch (error) {
            console.error('Error navigating to endpoint:', error);
            vscode.window.showErrorMessage(`Failed to navigate to ${endpoint.url}: ${error}`);
        }
    }

    getEndpointCount(): number {
        return this.endpoints.length;
    }
}
