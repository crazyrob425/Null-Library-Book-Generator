import express from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { runAutomation } from './automation-worker';
import { KdpAutomationPayload, BotUpdate } from '../types';
import {
  authorizeAutomationToken,
  readAutomationTokenFromUrl,
  requireAutomationToken,
} from './automationAuth';

const app = express();
const server = http.createServer(app);
const AUTOMATION_TOKEN = requireAutomationToken();
const wss = new WebSocketServer({
  server,
  verifyClient: (info, done) => {
    const presented = readAutomationTokenFromUrl(info.req.url);
    if (!authorizeAutomationToken(presented, AUTOMATION_TOKEN)) {
      done(false, 401, 'Unauthorized');
      return;
    }
    done(true);
  },
});

const PORT = process.env.PORT || 8080;
// Local runs stay on loopback. Container hosts that must accept the platform
// proxy set AUTOMATION_HOST=0.0.0.0; every socket still needs the token.
const HOST = process.env.AUTOMATION_HOST || '127.0.0.1';
const isNonEmptyDataUrl = (value: unknown, prefix: string): value is string =>
    typeof value === 'string' && value.trim().startsWith(prefix) && value.includes(',');

wss.on('connection', (ws: WebSocket) => {
    console.log('Client connected');
    let automationGenerator: AsyncGenerator<void, void, string> | null = null;

    const sendUpdate = (update: BotUpdate) => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(update));
        }
    };

    ws.on('message', async (message: string) => {
        try {
            const data = JSON.parse(message);

            if (automationGenerator) {
                // An automation process is already running and waiting for input (e.g., CAPTCHA).
                if (data.type === 'captcha_solution') {
                    const result = await automationGenerator.next(data.solution);
                    if (result.done) {
                        automationGenerator = null; // The generator has finished.
                    }
                } else {
                    // BOT-01: Reject new start requests while a run is active
                    sendUpdate({ type: 'error', message: 'An automation run is already in progress. Send a captcha_solution or wait for completion.' });
                }
            } else {
                // SEC-01: Validate payload shape before starting automation
                const payload = data as KdpAutomationPayload;
                const hasValidEpubBlob = isNonEmptyDataUrl((payload as any)?.epubBlob, 'data:application/epub+zip;base64,');
                const hasValidCoverImageUrl = isNonEmptyDataUrl(payload?.coverImageUrl, 'data:image/');
                if (
                    !payload ||
                    typeof payload !== 'object' ||
                    !payload.outline?.title ||
                    !payload.outline?.subtitle ||
                    !Array.isArray(payload.outline?.tableOfContents) ||
                    !payload.kdpMarketingInfo ||
                    !payload.authorProfile ||
                    !hasValidEpubBlob ||
                    !hasValidCoverImageUrl
                ) {
                    sendUpdate({ type: 'error', message: 'Invalid payload: missing or invalid required fields (outline, kdpMarketingInfo, authorProfile, epubBlob, coverImageUrl).' });
                    return;
                }

                console.log('Received automation payload for:', payload.outline.title);

                automationGenerator = runAutomation(payload, sendUpdate);
                const result = await automationGenerator.next();
                if (result.done) {
                    automationGenerator = null; // The generator finished without yielding.
                }
            }
        } catch (error) {
            console.error('Error processing message:', error);
            const errorMessage = (error instanceof Error) ? error.message : 'Invalid payload or server error.';
            sendUpdate({ type: 'error', message: errorMessage });
            ws.close();
        }
    });

    ws.on('close', () => {
        console.log('Client disconnected');
        // Terminate any running generator if the client disconnects.
        if (automationGenerator) {
            automationGenerator.return();
            automationGenerator = null;
        }
    });

    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
    });
});

server.listen(Number(PORT), HOST, () => {
    console.log(`Server is listening on ${HOST}:${PORT}`);
});
