const state = {
  term: "",
  page: 1,
};

const els = {
  form: document.getElementById("search-form"),
  searchInput: document.getElementById("search-input"),
  pageInput: document.getElementById("page-input"),
  status: document.getElementById("status"),
  results: document.getElementById("results"),
  pagination: document.getElementById("pagination"),
  prevPage: document.getElementById("prev-page"),
  nextPage: document.getElementById("next-page"),
  pageLabel: document.getElementById("page-label"),
  recentList: document.getElementById("recent-list"),
  refreshRecent: document.getElementById("refresh-recent"),
  tabBtns: document.querySelectorAll(".tab-btn"),
  tabPanels: document.querySelectorAll(".tab-panel"),
};

function activateTab(name) {
  els.tabBtns.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === name));
  els.tabPanels.forEach((panel) => panel.classList.toggle("active", panel.id === `${name}-tab`));
  if (name === "recent") loadRecent();
}

els.tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => activateTab(btn.dataset.tab));
});

function setStatus(message, isError = false) {
  els.status.textContent = message;
  els.status.classList.toggle("error", isError);
}

function renderResults(data) {
  els.results.innerHTML = "";

  if (!data.results || data.results.length === 0) {
    setStatus(`No results for "${data.search}" on page ${data.page}.`);
    els.pagination.hidden = true;
    return;
  }

  setStatus(`Showing ${data.results.length} results for "${data.search}" (page ${data.page}, ~${data.totalResults} total).`);

  const frag = document.createDocumentFragment();
  for (const item of data.results) {
    const card = document.createElement("div");
    card.className = "result-card";

    const img = document.createElement("img");
    img.src = item.thumbnail || item.imageUrl;
    img.alt = item.description || "search result image";
    img.loading = "lazy";
    card.appendChild(img);

    const body = document.createElement("div");
    body.className = "card-body";

    const desc = document.createElement("div");
    desc.className = "desc";
    desc.textContent = item.description || "(no description)";
    body.appendChild(desc);

    if (item.creator) {
      const meta = document.createElement("div");
      meta.className = "meta";
      meta.textContent = `By ${item.creator}${item.license ? ` · ${item.license}` : ""}`;
      body.appendChild(meta);
    }

    const links = document.createElement("div");
    links.className = "links";

    const imgLink = document.createElement("a");
    imgLink.href = item.imageUrl;
    imgLink.target = "_blank";
    imgLink.rel = "noopener";
    imgLink.textContent = "Image";
    links.appendChild(imgLink);

    if (item.pageUrl) {
      const pageLink = document.createElement("a");
      pageLink.href = item.pageUrl;
      pageLink.target = "_blank";
      pageLink.rel = "noopener";
      pageLink.textContent = "Source page";
      links.appendChild(pageLink);
    }

    body.appendChild(links);
    card.appendChild(body);
    frag.appendChild(card);
  }
  els.results.appendChild(frag);

  els.pagination.hidden = false;
  els.pageLabel.textContent = `Page ${data.page}`;
  els.prevPage.disabled = data.page <= 1;
}

async function runSearch(term, page) {
  state.term = term;
  state.page = page;
  els.searchInput.value = term;
  els.pageInput.value = page;

  setStatus(`Searching for "${term}"...`);
  els.results.innerHTML = "";
  els.pagination.hidden = true;

  try {
    const res = await fetch(`/query/${encodeURIComponent(term)}?page=${page}`);
    const data = await res.json();

    if (!res.ok) {
      setStatus(data.error || "Something went wrong.", true);
      return;
    }

    renderResults(data);
  } catch (err) {
    setStatus("Network error: could not reach the search API.", true);
  }
}

els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  const term = els.searchInput.value.trim();
  const page = Math.max(1, parseInt(els.pageInput.value, 10) || 1);
  if (!term) return;
  runSearch(term, page);
});

els.prevPage.addEventListener("click", () => {
  if (state.page > 1) runSearch(state.term, state.page - 1);
});

els.nextPage.addEventListener("click", () => {
  runSearch(state.term, state.page + 1);
});

async function loadRecent() {
  els.recentList.innerHTML = "<li>Loading...</li>";
  try {
    const res = await fetch("/recent");
    const data = await res.json();

    if (!res.ok) {
      els.recentList.innerHTML = `<li>${data.error || "Could not load recent searches."}</li>`;
      return;
    }

    if (!data.length) {
      els.recentList.innerHTML = "<li>No searches yet. Try searching for something!</li>";
      return;
    }

    els.recentList.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (const entry of data) {
      const li = document.createElement("li");

      const btn = document.createElement("button");
      btn.className = "term-btn";
      btn.textContent = entry.term;
      btn.addEventListener("click", () => {
        activateTab("search");
        runSearch(entry.term, 1);
      });
      li.appendChild(btn);

      const when = document.createElement("span");
      when.className = "when";
      when.textContent = new Date(entry.when).toLocaleString();
      li.appendChild(when);

      frag.appendChild(li);
    }
    els.recentList.appendChild(frag);
  } catch (err) {
    els.recentList.innerHTML = "<li>Network error loading recent searches.</li>";
  }
}

els.refreshRecent.addEventListener("click", loadRecent);
