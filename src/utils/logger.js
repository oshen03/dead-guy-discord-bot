import fs from 'fs';
import path from 'path';

const LOG_DIR = 'logs';
const LOG_FILE = path.join(LOG_DIR, 'activity.log');

if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
}

export function logActivity(type, data) {
    const timestamp = new Date().toISOString();
    const logEntry = {
        timestamp,
        type,
        data: typeof data === 'string' ? data : JSON.stringify(data)
    };
    
    const logLine = `[${timestamp}] ${type}: ${logEntry.data}\n`;
    
    fs.appendFileSync(LOG_FILE, logLine, 'utf8');
}

export function getRecentLogs(lines = 50) {
    try {
        const content = fs.readFileSync(LOG_FILE, 'utf8');
        const allLines = content.split('\n').filter(line => line.trim());
        return allLines.slice(-lines);
    } catch (error) {
        return [];
    }
}

export function clearOldLogs(daysToKeep = 7) {
    try {
        const content = fs.readFileSync(LOG_FILE, 'utf8');
        const lines = content.split('\n');
        const cutoffDate = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
        
        const recentLines = lines.filter(line => {
            const match = line.match(/\[(.*?)\]/);
            if (!match) return false;
            
            const logDate = new Date(match[1]).getTime();
            return logDate > cutoffDate;
        });
        
        fs.writeFileSync(LOG_FILE, recentLines.join('\n'), 'utf8');
        logActivity('MAINTENANCE', 'Old logs cleared');
    } catch (error) {
        console.error('Error clearing old logs:', error);
    }
}
