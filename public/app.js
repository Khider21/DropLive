const itemsBox = document.querySelector("#items");
const emptyMessage = document.querySelector("#emptyMessage");
const form = document.querySelector("#uploadForm");
const formMessage = document.querySelector("#formMessage");
const socket = io();

function escapeHtml(value = "") {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function itemCard(item) {
  return `
    <article class="card" id="item-${item._id}">
      <a href="${item.fileUrl}" target="_blank"><img src="${item.fileUrl}" alt="${escapeHtml(item.title)}"></a>
      <div class="card-body">
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.description || "No description")}</p>
        <time>${new Date(item.createdAt).toLocaleString()}</time>
        <button class="delete" data-id="${item._id}">Delete</button>
      </div>
    </article>`;
}

function updateEmptyMessage() {
  emptyMessage.hidden = itemsBox.children.length > 0;
}

async function loadItems() {
  try {
    const response = await fetch("/api/items");
    if (!response.ok) throw new Error("Could not load images");
    const items = await response.json();
    itemsBox.innerHTML = items.map(itemCard).join("");
    updateEmptyMessage();
  } catch (error) {
    emptyMessage.textContent = error.message;
    emptyMessage.hidden = false;
  }
}

async function loadQuote() {
  const quoteText = document.querySelector("#quoteText");
  const quoteAuthor = document.querySelector("#quoteAuthor");
  quoteText.textContent = "Loading...";
  quoteAuthor.textContent = "";
  try {
    const response = await fetch("/api/items/quote");
    if (!response.ok) throw new Error();
    const data = await response.json();
    quoteText.textContent = `“${data.quote}”`;
    quoteAuthor.textContent = `— ${data.author}`;
  } catch {
    quoteText.textContent = "The quote service is unavailable right now.";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = form.querySelector("button");
  button.disabled = true;
  formMessage.className = "message";
  formMessage.textContent = "Uploading...";
  try {
    const response = await fetch("/api/items", { method: "POST", body: new FormData(form) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    form.reset();
    formMessage.textContent = "Image uploaded successfully!";
  } catch (error) {
    formMessage.className = "message error";
    formMessage.textContent = error.message || "Upload failed";
  } finally {
    button.disabled = false;
  }
});

itemsBox.addEventListener("click", async (event) => {
  if (!event.target.matches(".delete")) return;
  if (!confirm("Delete this image?")) return;
  const button = event.target;
  button.disabled = true;
  try {
    const response = await fetch(`/api/items/${button.dataset.id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
  } catch (error) {
    alert(error.message || "Delete failed");
    button.disabled = false;
  }
});

function showLiveNotice(text) {
  const notice = document.querySelector("#liveNotice");
  notice.textContent = text;
  setTimeout(() => { notice.textContent = ""; }, 2500);
}

socket.on("online_users", (count) => { document.querySelector("#onlineCount").textContent = count; });
socket.on("item_created", (item) => {
  if (!document.querySelector(`#item-${item._id}`)) itemsBox.insertAdjacentHTML("afterbegin", itemCard(item));
  updateEmptyMessage();
  showLiveNotice("A new image was added live!");
});
socket.on("item_updated", (item) => {
  const oldCard = document.querySelector(`#item-${item._id}`);
  if (oldCard) oldCard.outerHTML = itemCard(item);
  showLiveNotice("An image was updated live!");
});
socket.on("item_deleted", (id) => {
  document.querySelector(`#item-${id}`)?.remove();
  updateEmptyMessage();
  showLiveNotice("An image was deleted live!");
});

document.querySelector("#quoteButton").addEventListener("click", loadQuote);
loadItems();
loadQuote();
