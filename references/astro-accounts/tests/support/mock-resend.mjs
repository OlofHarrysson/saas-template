// Stands in for api.resend.com during tests: records sent emails and lists them at GET /sent.
import { createServer } from 'node:http';

const sent = [];
async function handle(request, response) {
  if (request.method === 'POST' && request.url === '/emails') {
    let body = '';
    for await (const chunk of request) body += chunk;
    sent.push(JSON.parse(body));
    response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ id: `email_${sent.length}` }));
  } else if (request.method === 'GET' && request.url === '/sent') {
    response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(sent));
  } else {
    response.writeHead(404).end();
  }
}
createServer((request, response) => void handle(request, response)).listen(Number(process.env.PORT), '127.0.0.1');
