import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { parseSpringControllerEndpoints } from './mappingParser';

export interface SpringEndpoint {
    url: string;
    method: string;
    controllerClass: string;
    methodName: string;
    lineNumber: number;
    fileName: string;
    filePath: string;
    methodComment: string;
    conditions: string[];
}

export class SpringControllerParser {

    async scanControllers(): Promise<SpringEndpoint[]> {
        const config = vscode.workspace.getConfiguration('springEndpointNavigator');
        const includePatterns = config.get<string[]>('includeFiles', ['**/*.java']);
        const excludePatterns = config.get<string[]>('excludeFiles', ['**/node_modules/**', '**/target/**', '**/build/**']);

        const endpoints: SpringEndpoint[] = [];

        for (const pattern of includePatterns) {
            const files = await vscode.workspace.findFiles(pattern, `{${excludePatterns.join(',')}}`);

            for (const file of files) {
                const fileEndpoints = await this.parseControllerFile(file.fsPath);
                endpoints.push(...fileEndpoints);
            }
        }

        return endpoints;
    }

    async parseControllerFile(filePath: string): Promise<SpringEndpoint[]> {
        const content = fs.readFileSync(filePath, 'utf8');
        return parseSpringControllerEndpoints(content).map(endpoint => ({
            ...endpoint,
            fileName: path.basename(filePath),
            filePath
        }));
    }
}
