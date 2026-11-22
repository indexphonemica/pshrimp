import type { Request } from 'express';

function format_log_message(str: string, level: string): string {
    return `[${new Date().toLocaleString()}] [${level}] ${str}`
}

export const log = function log(msg: string): void {
    console.error(format_log_message(msg, "LOG"))
}

export const log_request = function log_request(msg: string, req: Request): void {
    console.error(format_log_message(msg + " " + JSON.stringify(req?.params), "LOG")) // req is circular
}

export const error = function log_error(msg: unknown): void {
    console.error(format_log_message(String(msg), "ERR"))
}
