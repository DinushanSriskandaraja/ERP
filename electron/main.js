const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const net = require('net');

let mainWindow;
let serverProcess;

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, () => {
      const port = srv.address().port;
      srv.close((err) => resolve(port));
    });
    srv.on('error', reject);
  });
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  const isDev = !app.isPackaged;
  
  if (isDev) {
    // In dev, assume Next.js is running on port 3000 via concurrent script
    mainWindow.loadURL('http://localhost:3000');
  } else {
    // In prod, start the standalone Next.js server
    try {
      const port = await getFreePort();
      
      const serverPath = path.join(__dirname, '..', '.next', 'standalone', 'server.js');
      const envPath = path.join(__dirname, '..', '.next', 'standalone', '.env.local');
      
      let customEnv = {};
      const fs = require('fs');
      if (fs.existsSync(envPath)) {
        const envFile = fs.readFileSync(envPath, 'utf8');
        envFile.split('\\n').forEach(line => {
          const match = line.match(/^\\s*([\\w.-]+)\\s*=\\s*(.*)?\\s*$/);
          if (match) {
            let key = match[1];
            let value = match[2] || '';
            if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
            else if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
            customEnv[key] = value;
          }
        });
      }
      
      // Use process.execPath to run node scripts using Electron's bundled Node
      serverProcess = spawn(process.execPath, [serverPath], {
        cwd: path.dirname(serverPath),
        env: {
          ...process.env,
          ...customEnv,
          ELECTRON_RUN_AS_NODE: '1',
          NODE_ENV: 'production',
          PORT: port.toString(),
          HOSTNAME: '127.0.0.1'
        }
      });

      serverProcess.stdout.on('data', (data) => {
        console.log(`Next.js: ${data}`);
      });

      serverProcess.stderr.on('data', (data) => {
        console.error(`Next.js Error: ${data}`);
      });

      // Simple retry mechanism to wait for Next.js to start
      const checkServer = () => {
        const client = new net.Socket();
        client.connect({ port, host: '127.0.0.1' }, () => {
          client.end();
          mainWindow.loadURL(`http://127.0.0.1:${port}`);
        });
        client.on('error', () => {
          setTimeout(checkServer, 500);
        });
      };
      
      checkServer();

    } catch (error) {
      console.error('Failed to start server:', error);
    }
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (serverProcess) {
      serverProcess.kill();
    }
    app.quit();
  }
});
