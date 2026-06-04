export interface ParsedSpringEndpoint {
    url: string;
    method: string;
    controllerClass: string;
    methodName: string;
    lineNumber: number;
    methodComment: string;
}

interface MethodMapping {
    path: string;
    method: string;
    annotationLine: number;
}

export function parseSpringControllerEndpoints(content: string): ParsedSpringEndpoint[] {
    const lines = content.split(/\r?\n/);
    const controller = findController(lines);

    if (!controller) {
        return [];
    }

    const endpoints: ParsedSpringEndpoint[] = [];

    for (let i = 0; i < lines.length; i++) {
        const mapping = parseMethodMapping(lines[i], i);

        if (!mapping) {
            continue;
        }

        const method = findMethodDeclaration(lines, i);

        if (!method) {
            continue;
        }

        endpoints.push({
            url: combinePaths(controller.basePath, mapping.path),
            method: mapping.method,
            controllerClass: controller.className,
            methodName: method.name,
            lineNumber: method.lineNumber,
            methodComment: extractMethodComment(lines, mapping.annotationLine)
        });
    }

    return endpoints;
}

function findController(lines: string[]): { className: string; basePath: string } | null {
    let pendingController = false;
    let className = '';
    let basePath = '';

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        if (/@(?:RestController|Controller)(?:\s*\(.*\))?/.test(line)) {
            pendingController = true;
            continue;
        }

        if (pendingController && line.startsWith('@RequestMapping')) {
            basePath = extractFirstPath(line);
            continue;
        }

        const classMatch = line.match(/(?:public\s+)?class\s+(\w+)/);
        if (pendingController && classMatch) {
            className = classMatch[1];
            break;
        }
    }

    if (!className) {
        return null;
    }

    return { className, basePath };
}

function parseMethodMapping(line: string, annotationLine: number): MethodMapping | null {
    const trimmed = line.trim();
    const annotationMatch = trimmed.match(/^@(GetMapping|PostMapping|PutMapping|DeleteMapping|PatchMapping|RequestMapping)\b/);

    if (!annotationMatch) {
        return null;
    }

    const annotation = annotationMatch[1];
    return {
        path: extractFirstPath(trimmed),
        method: extractHttpMethod(annotation, trimmed),
        annotationLine
    };
}

function extractFirstPath(annotationLine: string): string {
    const quotedPathMatch = annotationLine.match(/(?:value|path)?\s*=\s*\{\s*["']([^"']+)["']/)
        || annotationLine.match(/(?:value|path)\s*=\s*["']([^"']+)["']/)
        || annotationLine.match(/\(\s*\{\s*["']([^"']+)["']/)
        || annotationLine.match(/\(\s*["']([^"']+)["']/);

    return quotedPathMatch ? quotedPathMatch[1] : '';
}

function extractHttpMethod(annotation: string, line: string): string {
    switch (annotation) {
        case 'GetMapping':
            return 'GET';
        case 'PostMapping':
            return 'POST';
        case 'PutMapping':
            return 'PUT';
        case 'DeleteMapping':
            return 'DELETE';
        case 'PatchMapping':
            return 'PATCH';
        case 'RequestMapping':
            return extractRequestMappingMethod(line);
        default:
            return 'GET';
    }
}

function extractRequestMappingMethod(line: string): string {
    const methodMatch = line.match(/method\s*=\s*(?:\{\s*)?RequestMethod\.(\w+)/);
    return methodMatch ? methodMatch[1].toUpperCase() : 'GET';
}

function findMethodDeclaration(lines: string[], annotationIndex: number): { name: string; lineNumber: number } | null {
    for (let i = annotationIndex + 1; i < lines.length; i++) {
        const line = lines[i].trim();

        if (!line || line.startsWith('@')) {
            continue;
        }

        const match = line.match(/(?:public|private|protected)?\s*(?:static\s+)?(?:[\w<>, ?\[\]]+\s+)?(\w+)\s*\(/);
        if (match) {
            return { name: match[1], lineNumber: i + 1 };
        }

        return null;
    }

    return null;
}

function extractMethodComment(lines: string[], annotationLineIndex: number): string {
    let i = annotationLineIndex - 1;

    while (i >= 0 && (lines[i].trim().startsWith('@') || lines[i].trim() === '')) {
        i--;
    }

    if (i < 0 || !lines[i].trim().endsWith('*/')) {
        return '';
    }

    const commentEnd = i;
    let commentStart = -1;

    for (; i >= 0; i--) {
        if (lines[i].trim().startsWith('/**')) {
            commentStart = i;
            break;
        }
    }

    if (commentStart === -1) {
        return '';
    }

    const comment = lines
        .slice(commentStart, commentEnd + 1)
        .map(line => line.trim()
            .replace(/^\/\*\*/, '')
            .replace(/\*\/$/, '')
            .replace(/^\*/, '')
            .trim())
        .filter(line => line && !line.startsWith('@'))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

    return comment.length > 150 ? `${comment.substring(0, 150)}...` : comment;
}

export function combinePaths(basePath: string, methodPath: string): string {
    const cleanBase = normalizePathPart(basePath);
    const cleanMethod = normalizePathPart(methodPath);
    const combined = `/${[cleanBase, cleanMethod].filter(Boolean).join('/')}`;
    return combined.replace(/\/+/g, '/');
}

function normalizePathPart(value: string): string {
    return value.replace(/^\/+|\/+$/g, '');
}
