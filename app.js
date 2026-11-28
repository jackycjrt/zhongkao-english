document.addEventListener("DOMContentLoaded", () => {
  // 1. 倍速控制
  const speedButtons = document.querySelectorAll(".btn-chip[data-target]");
  speedButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const rate = parseFloat(btn.getAttribute("data-rate"));
      const mediaEl = document.getElementById(targetId);
      if (mediaEl) {
        mediaEl.playbackRate = rate;
      }
      btn.parentElement.querySelectorAll(".btn-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  // 2. 媒体加载失败提示（方便本地未放入音视频时给出清晰引导）
  ["videoPlayer", "audioPlayer"].forEach((id) => {
    const el = document.getElementById(id);
    const fb = document.getElementById(id + "Fallback");
    if (el && fb) {
      el.addEventListener("error", () => {
        fb.style.display = "block";
      });
      const source = el.querySelector("source");
      if (source) {
        source.addEventListener("error", () => {
          fb.style.display = "block";
        });
      }
    }
  });

  // 3. 自动生成语法目录
  const grammarRoot = document.getElementById("grammarRoot");
  const tocList = document.getElementById("tocList");
  if (grammarRoot && tocList) {
    const headings = grammarRoot.querySelectorAll("h2, h3");
    headings.forEach((h, idx) => {
      if (!h.id) h.id = "sec-" + idx;
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent;
      if (h.tagName === "H3") a.classList.add("sub");
      li.appendChild(a);
      tocList.appendChild(li);
    });
  }

  // 4. 关键词实时搜索与高亮
  const searchInput = document.getElementById("grammarSearch");
  const searchCount = document.getElementById("searchCount");
  const originalHTML = grammarRoot ? grammarRoot.innerHTML : "";

  if (searchInput && grammarRoot) {
    let timer = null;
    searchInput.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const q = searchInput.value.trim();
        grammarRoot.innerHTML = originalHTML;
        if (!q) {
          searchCount.textContent = "";
          return;
        }
        const safeQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(safeQ, "gi");
        let hits = 0;

        const walk = (node) => {
          if (node.nodeType === 3) {
            const text = node.nodeValue;
            if (regex.test(text)) {
              const span = document.createElement("span");
              span.innerHTML = text.replace(regex, (m) => {
                hits++;
                return `<mark class="hl">${m}</mark>`;
              });
              node.parentNode.replaceChild(span, node);
            }
          } else if (node.nodeType === 1 && !["SCRIPT", "STYLE", "MARK"].includes(node.tagName)) {
            Array.from(node.childNodes).forEach(walk);
          }
        };
        walk(grammarRoot);
        searchCount.textContent = hits > 0 ? `找到 ${hits} 处` : "未找到";
        const firstMark = grammarRoot.querySelector("mark.hl");
        if (firstMark) {
          firstMark.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 180);
    });
  }

  // 5. 互动小测
  document.querySelectorAll(".quiz-item").forEach((item) => {
    const answer = item.getAttribute("data-answer");
    const exp = item.querySelector(".quiz-exp");
    const opts = item.querySelectorAll(".quiz-opt");
    opts.forEach((btn) => {
      btn.addEventListener("click", () => {
        opts.forEach((b) => b.classList.remove("correct", "wrong"));
        if (btn.getAttribute("data-val") === answer) {
          btn.classList.add("correct");
        } else {
          btn.classList.add("wrong");
          opts.forEach((b) => {
            if (b.getAttribute("data-val") === answer) b.classList.add("correct");
          });
        }
        if (exp) exp.style.display = "block";
      });
    });
  });

  // 6. 联系方式一键复制
  document.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy") || "";
      if (!text) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        }
        const orig = btn.textContent;
        btn.textContent = "已复制 ✓";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove("copied");
        }, 1800);
      } catch (e) {
        btn.textContent = "请手动复制";
        setTimeout(() => {
          btn.textContent = "复制";
        }, 1800);
      }
    });
  });
});
