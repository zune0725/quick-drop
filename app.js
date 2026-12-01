const createCodeButton = document.querySelector("#createCodeButton");
const codeDisplay = document.querySelector("#codeDisplay");
const codeInput = document.querySelector("#codeInput");
const connectButton = document.querySelector("#connectButton");
const connectionStatus = document.querySelector("#connectionStatus");
const fileInput = document.querySelector("#fileInput");
const sendButton = document.querySelector("#sendButton");
const sendStatus = document.querySelector("#sendStatus");
const receiveStatus = document.querySelector("#receiveStatus");
const receivedFiles = document.querySelector("#receivedFiles");

let peer;
let connection;
let receivingFile;
let fileChunks = [];
let receivedSize = 0;

function makeCode() {
  let code = "";

  for (let i = 0; i < 4; i++) {
    code += Math.floor(Math.random() * 9) + 1;
  }

  return code;
}

function updateSendButton() {
  sendButton.disabled =
    !fileInput.files[0] || !connection || !connection.open;
}

function createConnectionCode() {
  peer = new Peer(makeCode());

  peer.on("open", function (code) {
    codeDisplay.textContent = code;
    connectionStatus.textContent = "Code ready.";
  });

  peer.on("connection", setUpConnection);
}

function connectToDevice() {
  peer = new Peer();

  peer.on("open", function () {
    connection = peer.connect(codeInput.value.trim());
    setUpConnection(connection);
  });
}

function setUpConnection(fileConnection) {
  connection = fileConnection;

  connection.on("open", function () {
    connectionStatus.textContent = "Connected.";
    updateSendButton();
  });

  connection.on("data", receiveFileData);
}

async function sendFile() {
  const file = fileInput.files[0];

  sendButton.disabled = true;
  sendStatus.textContent = "Sending...";

  connection.send({
    type: "file-start",
    name: file.name,
    size: file.size,
    contentType: file.type
  });

  const chunkSize = 16 * 1024;

  for (let start = 0; start < file.size; start += chunkSize) {
    const chunk = await file.slice(start, start + chunkSize).arrayBuffer();
    connection.send(chunk);
  }

  sendStatus.textContent = "File sent.";
  updateSendButton();
}

function receiveFileData(data) {
  if (data.type === "file-start") {
    receivingFile = data;
    fileChunks = [];
    receivedSize = 0;
    receiveStatus.textContent = "Receiving " + data.name + "...";

    if (data.size === 0) {
      finishReceiving();
    }

    return;
  }

  fileChunks.push(data);
  receivedSize += data.byteLength;

  if (receivedSize >= receivingFile.size) {
    finishReceiving();
  }
}

function finishReceiving() {
  const file = receivingFile;
  const blob = new Blob(fileChunks, { type: file.contentType });
  const link = document.createElement("a");

  link.href = URL.createObjectURL(blob);
  link.download = file.name;
  link.textContent = "Download " + file.name;
  receivedFiles.append(link);

  receiveStatus.textContent = "File received.";
  receivingFile = null;
  fileChunks = [];
  receivedSize = 0;
}

fileInput.addEventListener("change", updateSendButt on);
createCodeButton.addEventListener("click", createConnectionCode);
connectButton.addEventListener("click", connectToDevice);
sendButton.addEventListener("click", sendFile);
