export interface ParsedSpringEndpoint {
    url: string;
    method: string;
    controllerClass: string;
    methodName: string;
    lineNumber: number;
    methodComment: string;
    conditions: string[];
}

interface MethodMapping {
    paths: string[];
    methods: string[];
    conditions: string[];
    annotationLine: number;
    endLine: number;
}

export function parseSpringControllerEndpoints(content: string): ParsedSpringEndpoint[] {
    const lines = content.split(/\r?\n/);
    const controller = findController(lines);

    if (!controller) {
        return [];
    }

    const endpoints: ParsedSpringEndpoint[] = [];

    for (let i = 0; i < lines.length; i++) {
        const annotation = collectAnnotation(lines, i);
        const mapping = annotation ? parseMethodMapping(annotation.text, i, annotation.endLine) : null;

        if (!mapping) {
            continue;
        }

        const method = findMethodDeclaration(lines, mapping.endLine);

        if (!method) {
            continue;
        }

        for (const basePath of controller.basePaths) {
            for (const methodPath of mapping.paths) {
                for (const httpMethod of mapping.methods) {
                    endpoints.push({
                        url: combinePaths(basePath, methodPath),
                        method: httpMethod,
                        controllerClass: controller.className,
                        methodName: method.name,
                        lineNumber: method.lineNumber,
                        methodComment: extractMethodComment(lines, mapping.annotationLine),
                        conditions: mapping.conditions
                    });
                }
            }
        }
    }

    return endpoints;
}

function findController(lines: string[]): { className: string; basePaths: string[] } | null {
    let hasControllerAnnotation = false;
    let className = '';
    let basePaths: string[] = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        if (/@(?:RestController|Controller)(?:\s*\(.*\))?/.test(line)) {
            hasControllerAnnotation = true;
            continue;
        }

        if (line.startsWith('@RequestMapping')) {
            basePaths = extractPaths(collectAnnotation(lines, i)?.text || line);
            continue;
        }

        const classMatch = line.match(/^(?:(?:public|protected|private|abstract|final|static)\s+)*class\s+(\w+)/);
        if (hasControllerAnnotation && classMatch) {
            className = classMatch[1];
            break;
        }
    }

    if (!className) {
        return null;
    }

    return { className, basePaths: basePaths.length > 0 ? basePaths : [''] };
}

function collectAnnotation(lines: string[], startLine: number): { text: string; endLine: number } | null {
    const firstLine = lines[startLine].trim();

    if (!firstLine.startsWith('@')) {
        return null;
    }

    const annotationLines = [firstLine];
    let balance = countParentheses(firstLine);
    let endLine = startLine;

    while (balance > 0 && endLine + 1 < lines.length) {
        endLine++;
        const nextLine = lines[endLine].trim();
        annotationLines.push(nextLine);
        balance += countParentheses(nextLine);
    }

    return {
        text: annotationLines.join(' '),
        endLine
    };
}

function countParentheses(value: string): number {
    let balance = 0;
    let inQuote: string | null = null;

    for (let i = 0; i < value.length; i++) {
        const character = value[i];
        const previous = value[i - 1];

        if ((character === '"' || character === "'") && previous !== '\\') {
            inQuote = inQuote === character ? null : character;
            continue;
        }

        if (inQuote) {
            continue;
        }

        if (character === '(') {
            balance++;
        } else if (character === ')') {
            balance--;
        }
    }

    return balance;
}

function parseMethodMapping(annotationText: string, annotationLine: number, endLine: number): MethodMapping | null {
    const trimmed = annotationText.trim();
    const annotationMatch = trimmed.match(/^@(GetMapping|PostMapping|PutMapping|DeleteMapping|PatchMapping|RequestMapping)\b/);

    if (!annotationMatch) {
        return null;
    }

    const annotation = annotationMatch[1];
    return {
        paths: extractPaths(trimmed),
        methods: extractHttpMethods(annotation, trimmed),
        conditions: extractConditions(trimmed),
        annotationLine,
        endLine
    };
}

function extractPaths(annotationLine: string): string[] {
    const quotedPaths = [
        ...extractAttributeValues(annotationLine, 'value'),
        ...extractAttributeValues(annotationLine, 'path')
    ];

    if (quotedPaths.length > 0) {
        return quotedPaths;
    }

    const positionalPaths = extractPositionalValues(annotationLine);
    return positionalPaths.length > 0 ? positionalPaths : [''];
}

function extractQuotedValues(value: string): string[] {
    const matches = Array.from(value.matchAll(/["']([^"']+)["']/g));
    return matches.map(match => match[1]);
}

function extractHttpMethods(annotation: string, line: string): string[] {
    switch (annotation) {
        case 'GetMapping':
            return ['GET'];
        case 'PostMapping':
            return ['POST'];
        case 'PutMapping':
            return ['PUT'];
        case 'DeleteMapping':
            return ['DELETE'];
        case 'PatchMapping':
            return ['PATCH'];
        case 'RequestMapping':
            return extractRequestMappingMethod(line);
        default:
            return ['GET'];
    }
}

function extractConditions(annotationLine: string): string[] {
    const conditions: string[] = [];

    for (const attribute of ['params', 'headers']) {
        const values = extractAttributeValues(annotationLine, attribute);
        for (const value of values) {
            conditions.push(`${attribute}: ${value}`);
        }
    }

    return conditions;
}

function extractAttributeValues(annotationLine: string, attribute: string): string[] {
    const attributeMatch = new RegExp(`${attribute}\\s*=`).exec(annotationLine);
    if (!attributeMatch) {
        return [];
    }

    const valueStart = attributeMatch.index + attributeMatch[0].length;
    const valueExpression = annotationLine.slice(valueStart).trimStart();

    if (valueExpression.startsWith('{')) {
        const arrayExpression = readBalancedArrayExpression(valueExpression);
        return extractQuotedValues(arrayExpression);
    }

    const quotedValue = readQuotedValue(valueExpression);
    return quotedValue ? [quotedValue] : [];
}

function extractPositionalValues(annotationLine: string): string[] {
    const start = annotationLine.indexOf('(');
    const end = annotationLine.lastIndexOf(')');

    if (start === -1 || end === -1 || end <= start) {
        return [];
    }

    const argumentExpression = annotationLine.slice(start + 1, end);
    if (argumentExpression.includes('=')) {
        return [];
    }

    return extractQuotedValues(argumentExpression);
}

function readBalancedArrayExpression(valueExpression: string): string {
    let inQuote: string | null = null;

    for (let i = 1; i < valueExpression.length; i++) {
        const character = valueExpression[i];
        const previous = valueExpression[i - 1];

        if ((character === '"' || character === "'") && previous !== '\\') {
            inQuote = inQuote === character ? null : character;
            continue;
        }

        if (character === '}' && !inQuote) {
            return valueExpression.slice(0, i + 1);
        }
    }

    return valueExpression;
}

function readQuotedValue(valueExpression: string): string | null {
    const quote = valueExpression[0];
    if (quote !== '"' && quote !== "'") {
        return null;
    }

    for (let i = 1; i < valueExpression.length; i++) {
        if (valueExpression[i] === quote && valueExpression[i - 1] !== '\\') {
            return valueExpression.slice(1, i);
        }
    }

    return null;
}

function extractRequestMappingMethod(line: string): string[] {
    const arrayMatch = line.match(/method\s*=\s*\{([^}]+)\}/);
    if (arrayMatch) {
        const methods = Array.from(arrayMatch[1].matchAll(/RequestMethod\.(\w+)/g))
            .map(match => match[1].toUpperCase());
        return methods.length > 0 ? methods : ['GET'];
    }

    const methodMatch = line.match(/method\s*=\s*RequestMethod\.(\w+)/);
    return methodMatch ? [methodMatch[1].toUpperCase()] : ['GET'];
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
