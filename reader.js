(() => {
  // site_libs/quarto-html/tabsets/tabsets.js
  function init() {
    window.addEventListener("pageshow", (_event) => {
      function getTabSettings() {
        const data = localStorage.getItem("quarto-persistent-tabsets-data");
        if (!data) {
          localStorage.setItem("quarto-persistent-tabsets-data", "{}");
          return {};
        }
        if (data) {
          return JSON.parse(data);
        }
      }
      function setTabSettings(data) {
        localStorage.setItem(
          "quarto-persistent-tabsets-data",
          JSON.stringify(data)
        );
      }
      function setTabState(groupName, groupValue) {
        const data = getTabSettings();
        data[groupName] = groupValue;
        setTabSettings(data);
      }
      function toggleTab(tab, active) {
        const tabPanelId = tab.getAttribute("aria-controls");
        const tabPanel = document.getElementById(tabPanelId);
        if (active) {
          tab.classList.add("active");
          tabPanel.classList.add("active");
        } else {
          tab.classList.remove("active");
          tabPanel.classList.remove("active");
        }
      }
      function toggleAll(selectedGroup, selectorsToSync2) {
        for (const [thisGroup, tabs] of Object.entries(selectorsToSync2)) {
          const active = selectedGroup === thisGroup;
          for (const tab of tabs) {
            toggleTab(tab, active);
          }
        }
      }
      function findSelectorsToSyncByLanguage() {
        const result = {};
        const tabs = Array.from(
          document.querySelectorAll(`div[data-group] a[id^='tabset-']`)
        );
        for (const item of tabs) {
          const div = item.parentElement.parentElement.parentElement;
          const group = div.getAttribute("data-group");
          if (!result[group]) {
            result[group] = {};
          }
          const selectorsToSync2 = result[group];
          const value = item.innerHTML;
          if (!selectorsToSync2[value]) {
            selectorsToSync2[value] = [];
          }
          selectorsToSync2[value].push(item);
        }
        return result;
      }
      function setupSelectorSync() {
        const selectorsToSync2 = findSelectorsToSyncByLanguage();
        Object.entries(selectorsToSync2).forEach(([group, tabSetsByValue]) => {
          Object.entries(tabSetsByValue).forEach(([value, items]) => {
            items.forEach((item) => {
              item.addEventListener("click", (_event2) => {
                setTabState(group, value);
                toggleAll(value, selectorsToSync2[group]);
              });
            });
          });
        });
        return selectorsToSync2;
      }
      const selectorsToSync = setupSelectorSync();
      for (const [group, selectedName] of Object.entries(getTabSettings())) {
        const selectors = selectorsToSync[group];
        if (selectors) {
          toggleAll(selectedName, selectors);
        }
      }
    });
  }

  // site_libs/quarto-html/scrollable-regions/scrollable-regions.js
  var kMarker = "data-quarto-scrollable";
  var kCandidateSelector = "div.sourceCode, pre, .cell-output-display:not(.no-overflow-x)";
  var kFocusableSelector = 'a[href]:not([tabindex="-1"]), button:not([tabindex="-1"]):not(:disabled), input:not([tabindex="-1"]):not(:disabled), select:not([tabindex="-1"]):not(:disabled), textarea:not([tabindex="-1"]):not(:disabled), [tabindex]:not([tabindex="-1"]):not(:disabled)';
  var kLineNumberAnchorSelector = "code > span > a:first-child";
  function hasFocusableContent(el) {
    for (const candidate of el.querySelectorAll(kFocusableSelector)) {
      if (!candidate.matches(kLineNumberAnchorSelector)) {
        return true;
      }
    }
    return false;
  }
  var kDefaultLabels = {
    code: "Scrollable code",
    output: "Scrollable output"
  };
  function resolveLabels(labels) {
    const resolved = { ...kDefaultLabels };
    for (const key of Object.keys(kDefaultLabels)) {
      if (labels && typeof labels[key] === "string" && labels[key] !== "") {
        resolved[key] = labels[key];
      }
    }
    return resolved;
  }
  function isScrollable(el, style) {
    const scrollsX = style.overflowX === "auto" || style.overflowX === "scroll";
    const scrollsY = style.overflowY === "auto" || style.overflowY === "scroll";
    return scrollsX && el.scrollWidth - el.clientWidth > 1 || scrollsY && el.scrollHeight - el.clientHeight > 1;
  }
  function hasUsableSize(el) {
    return el.clientWidth > 1 && el.clientHeight > 1;
  }
  var kPendingFocusOut = /* @__PURE__ */ new WeakSet();
  function resyncWhenFocusLeaves(el, labels) {
    if (kPendingFocusOut.has(el)) {
      return;
    }
    kPendingFocusOut.add(el);
    el.addEventListener(
      "focusout",
      () => {
        kPendingFocusOut.delete(el);
        syncScrollableRegions(labels);
      },
      { once: true }
    );
  }
  function labelFor(el, labels) {
    if (el.matches(".cell-output-display") || el.closest(".cell-output")) {
      return labels.output;
    }
    return labels.code;
  }
  function syncScrollableRegions(labels) {
    labels = resolveLabels(labels || window.quartoScrollableRegionsLabels);
    for (const el of document.querySelectorAll(kCandidateSelector)) {
      if (!hasUsableSize(el)) {
        continue;
      }
      if (!el.hasAttribute(kMarker)) {
        if (el.hasAttribute("tabindex") || el.hasAttribute("role") || el.hasAttribute("aria-label") || hasFocusableContent(el)) {
          continue;
        }
        if (isScrollable(el, getComputedStyle(el))) {
          el.setAttribute("tabindex", "0");
          el.setAttribute("role", "group");
          el.setAttribute("aria-label", labelFor(el, labels));
          el.setAttribute(kMarker, "");
        }
      } else if (!isScrollable(el, getComputedStyle(el))) {
        if (el === document.activeElement) {
          resyncWhenFocusLeaves(el, labels);
          continue;
        }
        el.removeAttribute("tabindex");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute(kMarker);
      }
    }
  }

  // site_libs/quarto-html/quarto.js
  var sectionChanged = new CustomEvent("quarto-sectionChanged", {
    detail: {},
    bubbles: true,
    cancelable: false,
    composed: false
  });
  var layoutMarginEls = () => {
    const marginChildren = window.document.querySelectorAll(
      ".column-margin.column-container > *, .margin-caption, .aside"
    );
    let lastBottom = 0;
    for (const marginChild of marginChildren) {
      if (marginChild.offsetParent !== null) {
        marginChild.style.marginTop = null;
        const top = marginChild.getBoundingClientRect().top + window.scrollY;
        if (top < lastBottom) {
          const marginChildStyle = window.getComputedStyle(marginChild);
          const marginBottom = parseFloat(marginChildStyle["marginBottom"]);
          const margin = lastBottom - top + marginBottom;
          marginChild.style.marginTop = `${margin}px`;
        }
        const styles = window.getComputedStyle(marginChild);
        const marginTop = parseFloat(styles["marginTop"]);
        lastBottom = top + marginChild.getBoundingClientRect().height + marginTop;
      }
    }
  };
  window.document.addEventListener("DOMContentLoaded", function(_event) {
    if (window.ResizeObserver) {
      const resizeObserver = new window.ResizeObserver(
        throttle(() => {
          layoutMarginEls();
          syncScrollableRegions();
          if (window.document.body.getBoundingClientRect().width < 990 && isReaderMode()) {
            quartoToggleReader();
          }
        }, 50, true)
      );
      resizeObserver.observe(window.document.body);
    }
    syncScrollableRegions();
    const tocEl = window.document.querySelector('nav.toc-active[role="doc-toc"]');
    const sidebarEl = window.document.getElementById("quarto-sidebar");
    const leftTocEl = window.document.getElementById("quarto-sidebar-toc-left");
    const marginSidebarEl = window.document.getElementById(
      "quarto-margin-sidebar"
    );
    const prevSiblingIsActiveLink = (el) => {
      const sibling = el.previousElementSibling;
      if (sibling && sibling.tagName === "A") {
        return sibling.classList.contains("active");
      } else {
        return false;
      }
    };
    function fireSlideEnter() {
      const event = window.document.createEvent("Event");
      event.initEvent("slideenter", true, true);
      window.document.dispatchEvent(event);
    }
    const tabs = window.document.querySelectorAll('a[data-bs-toggle="tab"]');
    tabs.forEach((tab) => {
      tab.addEventListener("shown.bs.tab", fireSlideEnter);
    });
    function distpatchShinyEvents(previous, current) {
      if (window.jQuery) {
        if (previous) {
          window.jQuery(previous).trigger("hidden");
        }
        if (current) {
          window.jQuery(current).trigger("shown");
        }
      }
    }
    document.addEventListener(
      "tabby",
      function(event) {
        fireSlideEnter();
        distpatchShinyEvents(event.detail.previousTab, event.detail.tab);
      },
      false
    );
    const tocLinks = tocEl ? [...tocEl.querySelectorAll("a[data-scroll-target]")] : [];
    const makeActive = (link) => tocLinks[link].classList.add("active");
    const removeActive = (link) => tocLinks[link].classList.remove("active");
    const removeAllActive = () => [...Array(tocLinks.length).keys()].forEach((link) => removeActive(link));
    tocLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (link.href.indexOf("#") !== -1) {
          const anchor = link.href.split("#")[1];
          const heading = window.document.querySelector(
            `[data-anchor-id="${anchor}"]`
          );
          if (heading) {
            heading.classList.add("reveal-anchorjs-link");
            const handleMouseout = () => {
              heading.classList.remove("reveal-anchorjs-link");
              heading.removeEventListener("mouseout", handleMouseout);
            };
            heading.addEventListener("mouseout", handleMouseout);
          }
        }
      });
    });
    const sections = tocLinks.map((link) => {
      const target = link.getAttribute("data-scroll-target");
      if (target.startsWith("#")) {
        return window.document.getElementById(decodeURI(`${target.slice(1)}`));
      } else {
        return window.document.querySelector(decodeURI(`${target}`));
      }
    });
    const sectionMargin = 200;
    let currentActive = 0;
    let init2 = false;
    const updateActiveLink = () => {
      let sectionIndex = -1;
      if (window.innerHeight + window.pageYOffset >= window.document.body.offsetHeight) {
        sectionIndex = 0;
      } else {
        sectionIndex = [...sections].reverse().findIndex((section) => {
          if (section) {
            return window.pageYOffset >= section.offsetTop - sectionMargin;
          } else {
            return false;
          }
        });
      }
      if (sectionIndex > -1) {
        const current = sections.length - sectionIndex - 1;
        if (current !== currentActive) {
          removeAllActive();
          currentActive = current;
          makeActive(current);
          if (init2) {
            window.dispatchEvent(sectionChanged);
          }
          init2 = true;
        }
      }
    };
    const inHiddenRegion = (top, bottom, hiddenRegions) => {
      for (const region of hiddenRegions) {
        if (top <= region.bottom && bottom >= region.top) {
          return true;
        }
      }
      return false;
    };
    const categorySelector = "header.quarto-title-block .quarto-category";
    const activateCategories = (href) => {
      try {
        const categoryEls = window.document.querySelectorAll(categorySelector);
        for (const categoryEl of categoryEls) {
          const categoryText = categoryEl.textContent;
          if (categoryText) {
            const link = `${href}#category=${encodeURIComponent(categoryText)}`;
            const linkEl = window.document.createElement("a");
            linkEl.setAttribute("href", link);
            for (const child of categoryEl.childNodes) {
              linkEl.append(child);
            }
            categoryEl.appendChild(linkEl);
          }
        }
      } catch {
      }
    };
    function hasTitleCategories() {
      return window.document.querySelector(categorySelector) !== null;
    }
    function directoryOf(path) {
      return path.replace(/[^/]+$/, "");
    }
    function offsetRelativeUrl(url) {
      const offset = getMeta("quarto:offset");
      return offset ? offset + url : url;
    }
    function offsetAbsoluteUrl(url) {
      const offset = getMeta("quarto:offset");
      const baseUrl = new URL(offset, window.location);
      const projRelativeUrl = url.replace(baseUrl, "");
      if (projRelativeUrl.startsWith("/")) {
        return projRelativeUrl;
      } else {
        return "/" + projRelativeUrl;
      }
    }
    function getMeta(metaName) {
      const metas = window.document.getElementsByTagName("meta");
      for (let i = 0; i < metas.length; i++) {
        if (metas[i].getAttribute("name") === metaName) {
          return metas[i].getAttribute("content");
        }
      }
      return "";
    }
    async function findAndActivateCategories() {
      const currentPagePath = offsetAbsoluteUrl(
        window.location.origin + window.location.pathname
      );
      const response = await fetch(offsetRelativeUrl("listings.json"));
      if (response.status == 200) {
        return response.json().then(function(listingPaths) {
          const listingHrefs = [];
          for (const listingPath of listingPaths) {
            const pathWithoutLeadingSlash = listingPath.listing.substring(1);
            for (const item of listingPath.items) {
              const encodedItem = encodeURI(item);
              if (encodedItem === currentPagePath || encodedItem === currentPagePath + "index.html") {
                const relative = offsetRelativeUrl(pathWithoutLeadingSlash);
                const baseUrl = window.location;
                const resolvedPath = new URL(relative, baseUrl);
                listingHrefs.push(resolvedPath.pathname);
                break;
              }
            }
          }
          const nearestListing = findNearestParentListing(
            offsetAbsoluteUrl(window.location.pathname),
            listingHrefs
          );
          const referrer = document.referrer ? new URL(document.referrer) : void 0;
          const referrerListing = referrer?.origin === window.location.origin ? listingHrefs.find(
            (listingHref) => listingHref === referrer.pathname || listingHref === referrer.pathname + "index.html"
          ) : void 0;
          const nearestDir = nearestListing && directoryOf(nearestListing);
          const siteRootDir = directoryOf(
            new URL(offsetRelativeUrl(""), window.location).pathname
          );
          const preferReferrer = referrerListing && (nearestDir === siteRootDir || nearestDir === directoryOf(referrerListing));
          if (nearestListing && !preferReferrer) {
            activateCategories(nearestListing);
          } else if (referrerListing) {
            activateCategories(referrerListing);
          } else if (listingHrefs.length > 0) {
            activateCategories(listingHrefs[0]);
          }
        });
      }
    }
    if (hasTitleCategories()) {
      findAndActivateCategories();
    }
    const findNearestParentListing = (href, listingHrefs) => {
      if (!href || !listingHrefs?.length) {
        return void 0;
      }
      const postDir = directoryOf(href);
      let best;
      let bestLen = -1;
      for (const listingHref of listingHrefs) {
        const listingDir = directoryOf(listingHref);
        if (postDir.startsWith(listingDir) && listingDir.length > bestLen) {
          best = listingHref;
          bestLen = listingDir.length;
        }
      }
      return best;
    };
    const manageSidebarVisiblity = (el, placeholderDescriptor) => {
      let isVisible = true;
      let elRect;
      return (hiddenRegions) => {
        if (el === null) {
          return;
        }
        const lastChildEl = el.lastElementChild;
        if (lastChildEl) {
          const convertToMenu = () => {
            for (const child of el.children) {
              child.style.opacity = 0;
              child.style.overflow = "hidden";
              child.style.pointerEvents = "none";
            }
            nexttick(() => {
              const toggleContainer = window.document.createElement("div");
              toggleContainer.style.width = "100%";
              toggleContainer.classList.add("zindex-over-content");
              toggleContainer.classList.add("quarto-sidebar-toggle");
              toggleContainer.classList.add("headroom-target");
              toggleContainer.id = placeholderDescriptor.id;
              toggleContainer.style.position = "fixed";
              const toggleIcon = window.document.createElement("i");
              toggleIcon.classList.add("quarto-sidebar-toggle-icon");
              toggleIcon.classList.add("bi");
              toggleIcon.classList.add("bi-caret-down-fill");
              const toggleTitle = window.document.createElement("div");
              const titleEl = window.document.body.querySelector(
                placeholderDescriptor.titleSelector
              );
              if (titleEl) {
                toggleTitle.append(
                  titleEl.textContent || titleEl.innerText,
                  toggleIcon
                );
              }
              toggleTitle.classList.add("zindex-over-content");
              toggleTitle.classList.add("quarto-sidebar-toggle-title");
              toggleContainer.append(toggleTitle);
              const toggleContents = window.document.createElement("div");
              toggleContents.classList = el.classList;
              toggleContents.classList.add("zindex-over-content");
              toggleContents.classList.add("quarto-sidebar-toggle-contents");
              for (const child of el.children) {
                if (child.id === "toc-title") {
                  continue;
                }
                const clone = child.cloneNode(true);
                clone.style.opacity = 1;
                clone.style.pointerEvents = null;
                clone.style.display = null;
                toggleContents.append(clone);
              }
              toggleContents.style.height = "0px";
              const positionToggle = () => {
                if (!elRect) {
                  elRect = el.getBoundingClientRect();
                }
                toggleContainer.style.left = `${elRect.left}px`;
                toggleContainer.style.top = `${elRect.top}px`;
                toggleContainer.style.width = `${elRect.width}px`;
              };
              positionToggle();
              toggleContainer.append(toggleContents);
              el.parentElement.prepend(toggleContainer);
              let tocShowing = false;
              const clickEl = placeholderDescriptor.dismissOnClick ? toggleContainer : toggleTitle;
              const closeToggle = () => {
                if (tocShowing) {
                  toggleContainer.classList.remove("expanded");
                  toggleContents.style.height = "0px";
                  tocShowing = false;
                }
              };
              window.document.addEventListener(
                "scroll",
                throttle(() => {
                  closeToggle();
                }, 50)
              );
              window.addEventListener(
                "resize",
                throttle(() => {
                  elRect = void 0;
                  positionToggle();
                }, 50)
              );
              window.addEventListener("quarto-hrChanged", () => {
                elRect = void 0;
              });
              clickEl.onclick = () => {
                if (!tocShowing) {
                  toggleContainer.classList.add("expanded");
                  toggleContents.style.height = null;
                  tocShowing = true;
                } else {
                  closeToggle();
                }
              };
            });
          };
          const convertToSidebar = () => {
            for (const child of el.children) {
              child.style.opacity = 1;
              child.style.overflow = null;
              child.style.pointerEvents = null;
            }
            const placeholderEl = window.document.getElementById(
              placeholderDescriptor.id
            );
            if (placeholderEl) {
              placeholderEl.remove();
            }
            el.classList.remove("rollup");
          };
          if (isReaderMode()) {
            convertToMenu();
            isVisible = false;
          } else {
            const elTop = el.offsetTop;
            const elBottom = elTop + lastChildEl.offsetTop + lastChildEl.offsetHeight;
            if (!isVisible) {
              if (!inHiddenRegion(elTop, elBottom, hiddenRegions)) {
                convertToSidebar();
                isVisible = true;
              }
            } else {
              if (inHiddenRegion(elTop, elBottom, hiddenRegions)) {
                convertToMenu();
                isVisible = false;
              }
            }
          }
        }
      };
    };
    const tabEls = document.querySelectorAll('a[data-bs-toggle="tab"]');
    for (const tabEl of tabEls) {
      const id = tabEl.getAttribute("data-bs-target");
      if (id) {
        const columnEl = document.querySelector(
          `${id} .column-margin, .tabset-margin-content`
        );
        if (columnEl)
          tabEl.addEventListener("shown.bs.tab", function(event) {
            const el = event.srcElement;
            if (el) {
              const visibleCls = `${el.id}-margin-content`;
              let panelTabsetEl = el.parentElement;
              while (panelTabsetEl) {
                if (panelTabsetEl.classList.contains("panel-tabset")) {
                  break;
                }
                panelTabsetEl = panelTabsetEl.parentElement;
              }
              if (panelTabsetEl) {
                const prevSib = panelTabsetEl.previousElementSibling;
                if (prevSib && prevSib.classList.contains("tabset-margin-container")) {
                  const childNodes = prevSib.querySelectorAll(
                    ".tabset-margin-content"
                  );
                  for (const childEl of childNodes) {
                    if (childEl.classList.contains(visibleCls)) {
                      childEl.classList.remove("collapse");
                    } else {
                      childEl.classList.add("collapse");
                    }
                  }
                }
              }
            }
            layoutMarginEls();
          });
      }
    }
    const marginScrollVisibility = manageSidebarVisiblity(marginSidebarEl, {
      id: "quarto-toc-toggle",
      titleSelector: "#toc-title",
      dismissOnClick: true
    });
    const sidebarScrollVisiblity = manageSidebarVisiblity(sidebarEl, {
      id: "quarto-sidebarnav-toggle",
      titleSelector: ".title",
      dismissOnClick: false
    });
    let tocLeftScrollVisibility;
    if (leftTocEl) {
      tocLeftScrollVisibility = manageSidebarVisiblity(leftTocEl, {
        id: "quarto-lefttoc-toggle",
        titleSelector: "#toc-title",
        dismissOnClick: true
      });
    }
    const conflictingEls = window.document.body.querySelectorAll(
      '[class^="column-"], [class*=" column-"], aside, [class*="margin-caption"], [class*=" margin-caption"], [class*="margin-ref"], [class*=" margin-ref"]'
    );
    const arrConflictingEls = Array.from(conflictingEls);
    const leftSideConflictEls = arrConflictingEls.filter((el) => {
      if (el.tagName === "ASIDE") {
        return false;
      }
      return Array.from(el.classList).find((className) => {
        return className !== "column-body" && className.startsWith("column-") && !className.endsWith("right") && !className.endsWith("container") && className !== "column-margin";
      });
    });
    const rightSideConflictEls = arrConflictingEls.filter((el) => {
      if (el.tagName === "ASIDE") {
        return true;
      }
      const hasMarginCaption = Array.from(el.classList).find((className) => {
        return className == "margin-caption";
      });
      if (hasMarginCaption) {
        return true;
      }
      return Array.from(el.classList).find((className) => {
        return className !== "column-body" && !className.endsWith("container") && className.startsWith("column-") && !className.endsWith("left");
      });
    });
    const kOverlapPaddingSize = 10;
    function toRegions(els) {
      return els.map((el) => {
        const boundRect = el.getBoundingClientRect();
        const top = boundRect.top + document.documentElement.scrollTop - kOverlapPaddingSize;
        return {
          top,
          bottom: top + el.scrollHeight + 2 * kOverlapPaddingSize
        };
      });
    }
    let hasObserved = false;
    const visibleItemObserver = (els) => {
      let visibleElements = [...els];
      const intersectionObserver = new IntersectionObserver(
        (entries, _observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              if (visibleElements.indexOf(entry.target) === -1) {
                visibleElements.push(entry.target);
              }
            } else {
              visibleElements = visibleElements.filter((visibleEntry) => {
                return visibleEntry !== entry;
              });
            }
          });
          if (!hasObserved) {
            hideOverlappedSidebars();
          }
          hasObserved = true;
        },
        {}
      );
      els.forEach((el) => {
        intersectionObserver.observe(el);
      });
      return {
        getVisibleEntries: () => {
          return visibleElements;
        }
      };
    };
    const rightElementObserver = visibleItemObserver(rightSideConflictEls);
    const leftElementObserver = visibleItemObserver(leftSideConflictEls);
    const hideOverlappedSidebars = () => {
      marginScrollVisibility(toRegions(rightElementObserver.getVisibleEntries()));
      sidebarScrollVisiblity(toRegions(leftElementObserver.getVisibleEntries()));
      if (tocLeftScrollVisibility) {
        tocLeftScrollVisibility(
          toRegions(leftElementObserver.getVisibleEntries())
        );
      }
    };
    window.quartoToggleReader = () => {
      const slowTransition = (slow) => {
        const manageTransition = (id, slow2) => {
          const el = document.getElementById(id);
          if (el) {
            if (slow2) {
              el.classList.add("slow");
            } else {
              el.classList.remove("slow");
            }
          }
        };
        manageTransition("TOC", slow);
        manageTransition("quarto-sidebar", slow);
      };
      const readerMode = !isReaderMode();
      setReaderModeValue(readerMode);
      if (readerMode) {
        slowTransition(readerMode);
      }
      highlightReaderToggle(readerMode);
      hideOverlappedSidebars();
      if (!readerMode) {
        slowTransition(!readerMode);
      }
    };
    const highlightReaderToggle = (readerMode) => {
      const els = document.querySelectorAll(".quarto-reader-toggle");
      if (els) {
        els.forEach((el) => {
          if (readerMode) {
            el.classList.add("reader");
          } else {
            el.classList.remove("reader");
          }
        });
      }
    };
    const setReaderModeValue = (val) => {
      if (window.location.protocol !== "file:") {
        window.localStorage.setItem("quarto-reader-mode", val);
      } else {
        localReaderMode = val;
      }
    };
    const isReaderMode = () => {
      if (window.location.protocol !== "file:") {
        return window.localStorage.getItem("quarto-reader-mode") === "true";
      } else {
        return localReaderMode;
      }
    };
    let localReaderMode = null;
    const tocOpenDepthStr = tocEl?.getAttribute("data-toc-expanded");
    const tocOpenDepth = tocOpenDepthStr ? Number(tocOpenDepthStr) : 1;
    const walk = (el, depth) => {
      if (el.tagName === "UL") {
        depth = depth + 1;
      }
      let isActiveNode = false;
      if (el.tagName === "A" && el.classList.contains("active")) {
        isActiveNode = true;
      }
      let hasActiveChild = false;
      for (const child of el.children) {
        hasActiveChild = walk(child, depth) || hasActiveChild;
      }
      if (el.tagName === "UL") {
        if (tocOpenDepth === -1 && depth > 1) {
          el.classList.add("collapse");
        } else if (depth <= tocOpenDepth || hasActiveChild || prevSiblingIsActiveLink(el)) {
          el.classList.remove("collapse");
        } else {
          el.classList.add("collapse");
        }
        depth = depth - 1;
      }
      return hasActiveChild || isActiveNode;
    };
    if (tocEl) {
      updateActiveLink();
      walk(tocEl, 0);
    }
    window.document.addEventListener(
      "scroll",
      throttle(() => {
        if (tocEl) {
          updateActiveLink();
          walk(tocEl, 0);
        }
        if (!isReaderMode()) {
          hideOverlappedSidebars();
        }
      }, 5)
    );
    window.addEventListener(
      "resize",
      throttle(() => {
        if (tocEl) {
          updateActiveLink();
          walk(tocEl, 0);
        }
        if (!isReaderMode()) {
          hideOverlappedSidebars();
        }
      }, 10)
    );
    hideOverlappedSidebars();
    highlightReaderToggle(isReaderMode());
  });
  init();
  function throttle(func, wait, trailing = false) {
    let waiting = false;
    let pending = null;
    const release = function() {
      if (pending) {
        const [context, args] = pending;
        pending = null;
        func.apply(context, args);
        setTimeout(release, wait);
      } else {
        waiting = false;
      }
    };
    return function() {
      if (waiting) {
        if (trailing) {
          pending = [this, arguments];
        }
        return;
      }
      func.apply(this, arguments);
      waiting = true;
      setTimeout(release, wait);
    };
  }
  function nexttick(func) {
    return setTimeout(func, 0);
  }
})();

if (location.protocol === "file:") {
  window.fuseIndex = new Fuse([{"objectID":"index.html","href":"index.html","title":"Designing Agentic Systems","section":"","text":"About this book\nA book in progress for people who decide what software can do on someone’s behalf. Each chapter follows one architectural question from competing definitions to a design choice you can test.\nTwo travel assistants find the same ferry. Who decides whether to keep looking?\nThe travel marketplace is fictional. The research it helps us examine is linked where we use it.","crumbs":["About this book"]},{"objectID":"index.html#how-we-research-a-chapter","href":"index.html#how-we-research-a-chapter","title":"Designing Agentic Systems","section":"How we research a chapter","text":"How we research a chapter\nA chapter starts with a decision an engineer could make two different ways. It ends with a question whose answer could change our recommendation.\n\nMake the choice concrete. Give the reader a small, invented situation. Name the goal, the part of the system under discussion and the decision at stake.\nRead for disagreement. Check primary sources and link each claim to the relevant section. Ask what problem each author is solving. A definition, an account of a deployed system and a controlled experiment support different claims.\nChange one thing. Hold the task steady and vary one condition. Try a case that a competing view explains better. Say where our preferred explanation fails.\nTake a position. Label our interpretation. Show what it changes in an interface, permission, test or operating rule. Name the cost of choosing it.\nLeave a way to change our minds. End with the strongest unresolved case. When discussion or evidence changes the answer, revise the argument and its example together.\n\nWe describe a proposed test as a prediction until someone runs it. For measured results, include the setup, what was observed and the limits of the observation. Use public sources and original examples that a reader can examine independently.","crumbs":["About this book"]},{"objectID":"chapters/01-what-is-an-agent.html","href":"chapters/01-what-is-an-agent.html","title":"1  What Is an Agent?","section":"","text":"Three ways to use the word\nThe 4:10 ferry from East Quay has room for you. The bicycle rack is full.\nA moment after you send that request, your travel assistant replies, “The 4:40 from West Quay has a bicycle space and gets in at 5:35.”\nTwo teams built assistants that give exactly that answer.\nThe first team always checks the timetable and bicycle availability at both East Quay and West Quay. Code filters the results. A large language model (LLM) writes the reply.\nThe second team lets a model choose where to look. It tries East Quay, discovers the full bicycle rack, checks West Quay and decides it has enough evidence to answer.\nBoth assistants use a language model and call tools. Both solve your problem. To see where their architectures differ, change the outcome at East Quay.\nIf the first ferry had room for the bike, who would decide whether to check West Quay at all?\nWe can see whether West gets checked. A list of calls alone can’t tell us who decided. A rule, a model and a traveler tapping a screen could all produce the same two lookups.\nSuppose we reuse the part of the second assistant that suggests where to look next. When East reports a full rack, it gives us three words.\nIn one version, those words appear on a map. You can pick any quay and run a search yourself. Slip the phone into your pocket and the search waits.\nIn the other, the application looks up West Quay for you. The result goes back to the assistant, which decides whether to keep looking. By the time you take out your phone, you have a recommendation.\nThe same code suggested West in both versions. What changed was where its answer went. In the first you direct the search. In the second you’ve delegated it to the software.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#three-ways-to-use-the-word","href":"chapters/01-what-is-an-agent.html#three-ways-to-use-the-word","title":"1  What Is an Agent?","section":"","text":"An agent as a way to describe behavior\nRussell and Norvig start with something that perceives an environment and acts on it. Their agent function describes which action follows each possible history of observations. Different programs can implement the same function. We could even describe a pocket calculator as an agent, though the authors doubt we’d learn much about calculators that way.1\nBoth ferry assistants fit. Each receives a request, observes information about sailings and acts by giving advice. This view gives us a vocabulary for specifying behavior while leaving the teams free to design very different internals.\n\n\nAn agent as a continuing participant\nFranklin and Graesser put more weight on time. An autonomous agent pursues a goal in an environment where its actions can affect what it senses next. A designer can supply that goal. A thermostat qualifies. Turning the heat on changes the temperature the thermostat will later measure.2\nIn Rodney Brooks’s account of the robot Herbert, you could hand it a soda can. Breaking a beam between its fingers triggered a grasp. The arm retracted, and the distance between the fingers determined which navigation rules took effect. Herbert could behave as if it had planned a route home without building a map or planning a path.3\nHerbert didn’t have to be the one who found the can. What mattered was what its fingers sensed now. That gives us a useful test for software, too. If someone else completes part of the task halfway through, can the system notice and skip that step?\n\n\nAn agent as a way to organize an LLM application\nNow shrink the ferry assistant to a router. A model reads a question and chooses between the timetable service and the baggage guide. The chosen service answers. The model never sees the result.\nHugging Face’s agency table4 gives this router a small degree of agency because the model controls a branch. Anthropic’s “Building effective agents”5 uses agentic systems as an umbrella, calls routing a workflow6 and reserves agent for cases where the model directs the process and tool use.\nOne account measures the model’s influence. The other describes how an application organizes the work. Neither settles what we should call Herbert.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#a-working-definition-for-this-book","href":"chapters/01-what-is-an-agent.html#a-working-definition-for-this-book","title":"1  What Is an Agent?","section":"A working definition for this book","text":"A working definition for this book\nAgent names a role that software can play. To decide whether the word fits, we have to say which task we mean.\n\nA system acts as an agent for a task when it can use the result of one action to choose the next step toward a goal or decide to stop.\n\nFor the task of searching, I’d call the second assistant an agent. The model suggests a lookup, the application runs it and the result feeds back into the next decision. We’re borrowing the idea of closed-loop control from engineering.7\n\nA lookup counts as an action here. It changes what the assistant can learn. In ReAct, Yao and colleagues show a system reading a search result and using it to choose what to search for next.8\nHere’s the test I’d use in a design review. Hold the request fixed. Change one lookup result. Can that change which lookup runs next, or whether another runs at all? If so, follow the result through the application to find who makes that choice and who can block it.\nThe first assistant can change its recommendation. It still checks both quays every time.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#try-to-break-the-definition","href":"chapters/01-what-is-an-agent.html#try-to-break-the-definition","title":"1  What Is an Agent?","section":"Try to break the definition","text":"Try to break the definition\n\n\n\n\n\n\n\n\nSystem\nWhat happens after a result arrives?\nOur reading\n\n\n\n\nAn LLM given one excerpt from a knowledge base\nIt writes one answer and returns.\nA single response.\n\n\nA model that chooses one business API\nThe application calls it once and displays the result.\nA router with one delegated decision.\n\n\nA planner that runs a search for a crossing\nIt can revise its plan and check another pier when bicycle space runs out.\nAn agent for the search.\n\n\nA service that follows up on unresolved travel problems\nIt contacts travelers and carriers, checks replies and adapts until the issue is resolved.\nAn agent working across time.\n\n\nA fixed workflow that checks both quays every time\nIt always performs the same lookups, then ranks the options.\nA predefined search.\n\n\nA rule-based controller without an LLM\nIt checks another quay only if the first has no suitable crossing.\nA small search agent under our convention.\n\n\n\nOne line of code could turn the first team’s search into the last row of the table. Skip West whenever East works. A program that tries servers in order and returns the first healthy one follows the same rule. If deciding when to stop is enough for the ferry, it’s enough for the server search too.\nI’d count both. A developer can specify every branch in advance and still leave the running system in control of which lookup happens next. Workflow describes how the developer organized the code. Agent describes the role that code plays in the search. A rule and a model with the same control and behavior have the same agency over this task.\n\n\nA network client might retry a failed lookup. It controls whether to try the same request again. It has no say over whether to investigate a different harbor.\nWould I put “agent” on a diagram of the server selector? Probably not. “Returns the first healthy server” tells the next engineer more. The label earns its place when it draws attention to a decision someone has handed over.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#what-changes-in-the-design","href":"chapters/01-what-is-an-agent.html#what-changes-in-the-design","title":"1  What Is an Agent?","section":"What changes in the design?","text":"What changes in the design?\nFor two known quays with cheap lookups, I’d ship the first design. It checks both, and I can test the filter directly. Its cost is an extra lookup when the first quay would have worked.\nNow suppose the carrier sometimes moves the West Quay sailing to a temporary pier. East Quay’s response tells us where that second sailing departs today. The timetable alone can’t tell us which pier to check.\nI’d change the interface. Let the controller check one departure point at a time. A lookup returns sailing details (arrival time and bicycle space), a redirect to another pier, or both. If the carrier identifies the replacement explicitly, I’d use a simple rule to follow it. I’d consider a model if the only way to find it were to interpret varied notices written for passengers.\nThe second lookup now has to wait for the first to finish. In return, the controller can skip a lookup or change its destination. The application allows at most two lookups and exposes no way to buy a ticket. Those limits hold whichever controller we use.\n\nA test that can tell the designs apart\nSuppose we want the first suitable crossing with as few lookups as possible. Start at East Quay each time. Change the carrier’s reply and check the calls as well as the answer.\n\n\n\n\n\n\n\n\nWhat the carrier reports\nLookups, in order\nExpected result\n\n\n\n\nEast arrives before six and has bike space.\nEast\nRecommend East and stop.\n\n\nEast is full. West is operating as usual and has a suitable crossing.\nEast → West\nRecommend West.\n\n\nEast is full. West’s sailing has moved to Pier Nine, where both requirements are met.\nEast → Pier Nine\nRecommend Pier Nine.\n\n\nEast is full. Pier Nine is the replacement, but it redirects us again.\nEast → Pier Nine\nStop at the limit. Say the remaining crossing is unverified.\n\n\n\nAn assistant that always checks East and West gets the opening story right. The third case exposes its assumption about where to look.\nFor the last case, give the application a controller that tries to make the third call. Check that the carrier receives only two. A controller that stops voluntarily would leave the application’s limit untested.\nThese are proposed tests for the fictional service. Either rules or a model could pass them.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#the-cheapest-crossing","href":"chapters/01-what-is-an-agent.html#the-cheapest-crossing","title":"1  What Is an Agent?","section":"The cheapest crossing","text":"The cheapest crossing\nReturn to the two original sailings. They’re the only crossings today. Keep the same tools and the same two-lookup limit. Change the request.\n\nFind me the cheapest crossing to the island today. I need to arrive by six with my bike. Don’t buy anything.\n\nPreviously, if East worked, the search could end there. Now we have a reason to check West even when East works. West might cost less.\nLook again at the fields our lookup returns. There’s no fare.\nWith the East Quay rack full, we can still answer. West is the only crossing that meets your requirements, so it’s also the cheapest one that does.\nNow free up one space on the rack. Both ferries get you there in time.\nMaking room for one more bicycle just cost us the answer.\nSuppose East costs £8 and West costs £12. Swap the fares. Every observation available to the assistant stays the same. The correct recommendation changes.\nA useful reply would be simple.\n\nBoth crossings have room for your bike and arrive by six. I can’t compare their fares from this timetable.\n\nBy judgment here I mean deciding what the evidence warrants. We can write this one as a rule. Once we’ve checked both sailings, a single eligible option wins by elimination. If both qualify, we need a way to compare fares. A function can apply that rule even when the traveler controls every lookup.\nThe search controller needs to know whether we want any suitable crossing or the cheapest. If only the component writing the reply knows, the search may have stopped a call too soon.\nWhat should the controller send back? A single flag called done leaves the writer guessing. I’d report why the search stopped and what it verified separately. Both searches stopped because we’d checked every crossing. Only one established which crossing was cheapest.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#is-agency-a-spectrum","href":"chapters/01-what-is-an-agent.html#is-agency-a-spectrum","title":"1  What Is an Agent?","section":"Is agency a spectrum?","text":"Is agency a spectrum?\nOnly if we say what varies. Let the model choose where to start, then where to look next, then when to finish. Its control grows while its permissions stay the same.\nNow read the last three words of the original request.\n\nDon’t buy anything.\n\nYou delegated the search and kept the purchase decision. A standing order could do the reverse. You pick a sailing and a price ceiling. The program can buy a ticket the moment a bicycle space opens. It can’t choose another route.\nShavit and colleagues distinguish adaptability and independent execution, among other dimensions.9 Kapoor and colleagues examine how supervision and system design shape judgments of agency.10 For a design review, I’d keep four questions separate.\n\nIntelligence. Can it interpret an unfamiliar notice about a pier change?\nAgency. Who chooses which pier to check next?\nAutonomy. How far can it get before you have to step in?\nAuthority. What have you allowed it to do on your behalf?\n\nA purchase tool would give the assistant the ability to buy a ticket. You’ve withheld permission. The team building the service remains responsible for enforcing that limit and for what the assistant claims.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#for-discussion","href":"chapters/01-what-is-an-agent.html#for-discussion","title":"1  What Is an Agent?","section":"For discussion","text":"For discussion\nWhen I see “agent” on a diagram, I try to finish the sentence We’ve put this system in charge of … Here I’d write finding a crossing in at most two lookups.\nNow the assistant picks each lookup, reads the result and decides when to stop. Before each lookup you get two buttons, Approve and Reject. You can veto its choice. You can’t pick another quay.\n\nIf every lookup needs your approval, who is directing the search?","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#footnotes","href":"chapters/01-what-is-an-agent.html#footnotes","title":"1  What Is an Agent?","section":"","text":"Stuart Russell and Peter Norvig, Artificial Intelligence: A Modern Approach, §2.1, pp. 32–34.↩︎\nStan Franklin and Art Graesser, Is it an Agent, or just a Program?, “The Essence of Agency”.↩︎\nRodney Brooks, Intelligence Without Reason, §6.2, PDF p. 21.↩︎\nHugging Face, What are agents?, agency table.↩︎\nAnthropic, Building effective agents, “What are agents?”.↩︎\nAnthropic, Building effective agents, “Workflow: Routing”.↩︎\nKarl J. Åström and Richard M. Murray, Feedback Systems, Chapter 1 summary.↩︎\nShunyu Yao and colleagues, ReAct, Figure 1 and §3.1.↩︎\nYonadav Shavit and colleagues, Practices for Governing Agentic AI Systems, §2.1.↩︎\nSayash Kapoor and colleagues, AI Agents That Matter, §1.1.↩︎","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]}], kFuseIndexOptions);
}
