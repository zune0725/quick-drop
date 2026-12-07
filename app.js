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

let peer; // PeerJS instance
let connection; // DataConnection instance
let receivingFile; // Object to hold the file being received
let fileChunks = []; // Array to hold the received file chunks
let receivedSize = 0; //

function makeCode() { // Generate a random 4-digit code
  let code = "";

  for (let i = 0; i < 4; i++) {
    code += Math.floor(Math.random() * 9) + 1;
  }

  return code;
}

function updateSendButton() {// Enable or disable the send button based on file selection and connection status
  sendButton.disabled =
    !fileInput.files[0] || !connection || !connection.open;
}

function getPeerErrorMessage(err){ // Return a user-friendly error message based on the PeerJS error type
  switch (type){ 
    case "network":
    case "server-error":
    case "socket-error":
    case "socket-closed":
     return "Network error. Please check your connection and try again.";

    case "peer-unavailable":
      return "The peer is unavailable. Please check the code and try again.";

    case "disconnected":
      return "Disconnected from the server. Please try again."; 
    
    case "invalid-id":
      return "Invalid code. Please check the code and try again.";  
    
    default:
      return "An unknown error occurred. Please try again.";
  }
  

}

function createConnectionCode() {// Create a new PeerJS instance with a random code and set up event listeners for connection events
  peer = new Peer(makeCode());

  peer.on("open", function (code) {
    codeDisplay.textContent = code;
    connectionStatus.textContent = "Code ready.";
  });

  peer.on("connection", setUpConnection);

  peer.on("error", (err) => {
    console.error("PeerJS error:", err.type, err);
    connectionStatus.textContent = getPeerErrorMessage(err.type);
    connection = null;
    updateSendButton();
    

  })
}

function connectToDevice() { // Create a new PeerJS instance and connect to the peer with the code entered by the user
  peer = new Peer();

  peer.on("open", function () {
    connection = peer.connect(codeInput.value.trim());
    setUpConnection(connection);
  });

  peer.on("error", (err) => {
    console.error("PeerJS error:", err.type, err);
    connectionStatus.textContent = getPeerErrorMessage(err.type);
    connection = null;
    updateSendButton();
    

  })
}

function setUpConnection(fileConnection) { // Set up event listeners for the data connection and update the connection status
  connection = fileConnection;

  connection.on("open", function () {
    connectionStatus.textContent = "Connected.";
    updateSendButton();
  });

  connection.on("data", receiveFileData);
}

async function sendFile() { // Send the selected file in chunks over the data connection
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

  for (let start = 0; start < file.size; start += chunkSize) { // Send the file in chunks of 16KB
    const chunk = await file.slice(start, start + chunkSize).arrayBuffer();
    connection.send(chunk);
  }

  sendStatus.textContent = "File sent.";
  updateSendButton();
}

function receiveFileData(data) { // Handle incoming data from the data connection, either starting a new file transfer or receiving file chunks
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

  if (receivedSize >= receivingFile.size) { // If the received size matches or exceeds the expected file size, finalize the file reception
    finishReceiving();
  }
}

function finishReceiving() { // Create a Blob from the received file chunks and create a download link for the user
  const file = receivingFile;
  const blob = new Blob(fileChunks, { type: file.contentType });
  const link = document.createElement("a");

  link.href = URL.createObjectURL(blob);
  link.download = file.name;
  link.textContent = file.name;
  receivedFiles.replaceChildren(link);

  receiveStatus.textContent = "File received.";
  receivingFile = null;
  fileChunks = [];
  receivedSize = 0;
}

fileInput.addEventListener("change", updateSendButton);
createCodeButton.addEventListener("click", createConnectionCode);
connectButton.addEventListener("click", connectToDevice);
sendButton.addEventListener("click", sendFile);
