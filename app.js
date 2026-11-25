const input = document.querySelector("#fileInput");
const fileName = document.querySelector("#fileName");
const fileSize = document.querySelector("#fileSize");
const destinationSelect = document.querySelector("#destinationSelect");
const sendButton = document.querySelector("#sendButton");
const status = document.querySelector("#status");

function formatFileSize(bytes) {
  if (bytes < 1024) {
    return bytes + B;
  }

  const units = ["KB", "MB", "GB"];
  let size = bytes / 1024;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return size.toFixed(1) + " " + units[unitIndex]
}

function updateFileInfo() {
  const file = input.files[0];

  if (file) {
    fileName.textContent = file.name;
    fileSize.textContent = 'Size: ' + formatFileSize(file.size);
  } else {
    fileName.textContent = "No file selected";
    fileSize.textContent = "Size: N/A";
  }

  sendButton.disabled = !file || !destinationSelect.value;
  status.textContent = "";
}

function sendFile() {
  const file = input.files[0];

  if (!file) {
    status.textContent = "Please choose a file first.";
    return;
  }

  if (!destinationSelect.value) {
    status.textContent = "Please choose the receiving device.";
    return;
  }

  const destination = destinationSelect.options[destinationSelect.selectedIndex].text;
  status.textContent = `Ready to send ${file.name} to ${destination}. Cloud transfer is not connected yet.`;
}

input.addEventListener("change", updateFileInfo);
destinationSelect.addEventListener("change", updateFileInfo);
sendButton.addEventListener("click", sendFile);
