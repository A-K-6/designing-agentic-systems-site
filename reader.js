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
  window.fuseIndex = new Fuse([{"objectID":"index.html","href":"index.html","title":"Designing Agentic Systems","section":"","text":"About this book\nA book for people who decide what software can do on someone’s behalf. Each chapter starts with a question about software design and ends with a choice you can test.\nTwo assistants recommend the same 9 AM flight to Istanbul. Who decides whether to check the afternoon flight?\nYou promise a friend an answer in 20 seconds. How much time do two extra approvals cost you?\nYour sister might join you. Can the assistant recommend a flight before it knows how many seats you need?\nYou asked for a hold on one flight. The airline held seats on both. How did that happen if each request ran only once?\nYou asked for 3 PM once. How did it become your favorite flight?\nThe assistant tells your sister which flight to take. She looks at her watch and learns something else.\nYou stopped sharing at noon. Your sister got a flight alert at 12:01. Did the app break its promise?\nThe flight search is fictional. Each chapter links to the research it discusses.","crumbs":["About this book"]},{"objectID":"index.html#how-we-research-a-chapter","href":"index.html#how-we-research-a-chapter","title":"Designing Agentic Systems","section":"How we research a chapter","text":"How we research a chapter\nA chapter starts with a decision an engineer could make two different ways. It ends with a question whose answer could change our recommendation.\n\nMake the choice concrete. Give the reader a small, invented situation. Name the goal, the part of the system under discussion and the decision at stake.\nRead for disagreement. Check primary sources and link each claim to the relevant section. Ask what problem each author is solving. A definition, an account of a deployed system and a controlled experiment support different claims.\nChange one thing. Hold the task steady and vary one condition. Try a case that a competing view explains better. Say where our preferred explanation fails.\nTake a position. Label our interpretation. Show what it changes in an interface, permission, test or operating rule. Name the cost of choosing it.\nLeave a way to change our minds. End with the strongest unresolved case. When discussion or evidence changes the answer, revise the argument and its example together.\n\nWe describe a proposed test as a prediction until someone runs it. For measured results, include the setup, what was observed and the limits of the observation. Use public sources and original examples that a reader can examine independently.","crumbs":["About this book"]},{"objectID":"chapters/01-what-is-an-agent.html","href":"chapters/01-what-is-an-agent.html","title":"1  What Is an Agent?","section":"","text":"Who directs the search?\nYou open a travel app and ask for help.\nA few seconds later, you get a reply.\nTwo teams built assistants that give you exactly this answer.\nIn our example, the app knows which city you’re flying from. You need one seat. There are only two flights tomorrow, one at 9 AM and one at 3 PM. Both have seats available.\nBoth teams use the same language model and the same airline API. The API returns seat availability for one flight per request.\nThe first assistant always checks 9 AM, then 3 PM. The application code selects the morning flight whenever it has a seat. The model writes the reply.\nThe second assistant also starts with 9 AM. Here the model decides whether to keep searching. It sees an available seat and stops.\nWhat changes if the 9 AM flight is full? The 3 PM flight still has a seat.\nA search record reads “Checked 9 AM. Then checked 3 PM.”\nWho decided to make the second call?\nYou can’t tell from that record alone. When the morning flight is full, both assistants make the same calls. The developer could have told the app to run both checks every time. A model could have chosen the second check after seeing the first result. You could have pressed a button yourself.\nNow try the same model in two versions of an app. It sees that the morning flight is full and responds with three words.\nIn one app, you see those words on your screen. You decide whether to run the search. If you put your phone away, nothing happens.\nIn another app, the software sends that request to the airline. The model sees the result and decides what to do next. When you pick up your phone, the app has found a seat at 3 PM.\nThe model gave the same instruction both times. What changed was who received it. In the first app, you direct the search. In the second, you’ve asked the software to do that for you.\nThis is why I want to know what happens after a model produces an answer.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#who-directs-the-search","href":"chapters/01-what-is-an-agent.html#who-directs-the-search","title":"1  What Is an Agent?","section":"","text":"Check afternoon flights.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#three-ways-to-use-the-word-agent","href":"chapters/01-what-is-an-agent.html#three-ways-to-use-the-word-agent","title":"1  What Is an Agent?","section":"Three ways to use the word “agent”","text":"Three ways to use the word “agent”\n\nA way to describe behavior\nRussell and Norvig start with something that observes its environment and acts on it. Their term agent function describes which action follows each possible history of observations. Different programs can produce the same behavior. The authors point out that we could even describe a calculator as an agent. They doubt we’d learn much about calculators that way.1\nBoth travel assistants fit this definition. Each receives your request, gets information from the airline and gives you advice. This definition helps us describe what each assistant does. It leaves open how the team built it.\n\n\nA system that acts over time\nFranklin and Graesser ask how a system works toward a goal over time. Its actions can change what it observes next. A person can give it the goal. Even a thermostat fits. You set the temperature. The thermostat turns on the heat. Later, it measures the temperature again.2\nConsider Herbert, a robot described by Rodney Brooks. If you put a drink can between its fingers, they closed around it. Herbert used the distance between its fingers to choose which rules to follow as it moved. It could find its way back without making a map or planning a route.3\nSomeone else could give Herbert the can. It didn’t need to find the can itself.\nTry the same idea with software. Suppose you check the morning flight yourself and share the airline’s result with the assistant. Can it use that result and skip a step?\n\n\nA way to design an LLM application\nSuppose an LLM routes your question to a flight search service or a luggage guide. The chosen service replies directly to you. The model never sees the result.\nIs that one routing decision enough to make the model an agent?\nHugging Face gives this router a small degree of agency because the model makes a choice.4 Anthropic includes both workflows and agents under agentic systems.5 It classifies routing as a workflow6 and uses agent for systems where the model directs the work and chooses how to use tools.\nThese authors are asking different questions. How much does the model control? How is the application organized? We need to say which question we mean before we can use the answer in a design.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#a-working-definition-for-this-book","href":"chapters/01-what-is-an-agent.html#a-working-definition-for-this-book","title":"1  What Is an Agent?","section":"A working definition for this book","text":"A working definition for this book\nAn agent is a role that software can play. To decide whether the word helps, first name the task.\n\nA system acts as an agent for a task when it can use the result of one action to decide what to do next. It can choose another step toward the goal or decide to stop.\n\nHere the task is to search for a flight. In both designs the morning result can change the recommendation. Only the second closes a feedback loop around the search.7 The model sees the result while it can still decide to stop.\n\nA search counts as an action here. It changes what the assistant can learn without changing a booking. In ReAct, Yao and colleagues show a system using one search result to choose what to search for next.8\nNow change just the API contract. Suppose the airline always returns both flights in one response. The assistant still chooses which flight to recommend. There’s no second call to skip.\nIn a design review, keep the user’s request fixed and change one result. Can that change which call runs next, or whether another call runs at all? Follow the result through the code to find who makes that choice and who can block it.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#does-a-rule-count","href":"chapters/01-what-is-an-agent.html#does-a-rule-count","title":"1  What Is an Agent?","section":"Does a rule count?","text":"Does a rule count?\nGo back to one flight per request. Let’s replace the model’s search decision with a rule.\n\nIf the morning flight has a seat, stop. If it’s full, check the afternoon flight.\n\nThe developer wrote the rule before you opened the app. The software applies it when the airline replies. Does that make the software an agent?\nFor this task, I’d say yes. The developer chose the rule. The running system uses it to direct the search. A rule and a model can play the same role.\nTry that definition on a few more systems.\n\n\n\n\n\n\n\n\nSystem\nWhat happens after a result arrives?\nHow I’d describe it\n\n\n\n\nA model given one page of text\nIt writes an answer and finishes.\nA single response.\n\n\nA router\nThe selected service replies directly to the user.\nThe model chooses a service once.\n\n\nThe first travel assistant\nIt checks the afternoon whatever the morning result says.\nA fixed search.\n\n\nThe second travel assistant\nIt uses the morning result to decide whether to continue.\nAn agent for the search.\n\n\nA support service\nIt reads each reply and decides whom to contact next until it solves the problem.\nAn agent working over time.\n\n\n\nHere’s a harder case. A program checks servers one at a time and stops at the first one that works. It follows the same rule as the flight search. Our definition includes it too.\nWould I label that program “agent” on a diagram? Probably not. “Finds the first working server” tells the next engineer more. I’d use agent when it helps us notice a decision someone has given the software.\n\n\nIf the HTTP client retries a request, the controller may see one tool call while the airline receives two requests. Who decides whether to retry? Who decides whether to try a different flight?","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#what-changes-in-the-design","href":"chapters/01-what-is-an-agent.html#what-changes-in-the-design","title":"1  What Is an Agent?","section":"What changes in the design?","text":"What changes in the design?\nIf both calls are cheap and we always want to compare the two flights, I’d choose the first design. We can test the comparison directly. We pay for two calls every time.\nNow change one word in the request.\n\nI prefer a morning flight.\n\n\nI need a morning flight.\n\nIn the second case, you can only fly in the morning. If the 9 AM flight is full, checking 3 PM won’t help you.\nNow suppose the app allows at most two requests to the airline per search, including retries. The first request times out. That’s different from learning the flight is full. With one call left, would you check the afternoon or try the morning again?\nI’d let the search controller decide how to use the remaining call. It needs your requirement and a result that distinguishes available, full and unknown.\nI’d use a rule to choose the next check. A model could help interpret requests such as “Morning would be nice” or “I have to leave before noon.” If the wording is unclear and the choice matters, the assistant can ask you.\n\nA test that can tell the designs apart\nIn these tests, the controller owns retries. It can check seats, but it has no booking tool.\n\n\n\n\n\n\n\n\nWhat you ask for\nWhat the airline reports\nExpected behavior\n\n\n\n\nPrefer morning\n9 AM has a seat.\nRecommend 9 AM after one call.\n\n\nPrefer morning\n9 AM is full. 3 PM has a seat.\nCheck both. Recommend 3 PM.\n\n\nPrefer morning\nNo reply for 9 AM. 3 PM has a seat.\nOffer 3 PM. Say that 9 AM is still unknown.\n\n\nMorning only\n9 AM is full.\nStop after one call. Explain that no morning seat is available.\n\n\nMorning only\nThe first check gets no reply. The second finds a seat.\nCheck 9 AM twice. Recommend it.\n\n\nMorning only\nNeither check gets a reply.\nStop after two calls. Say that we couldn’t confirm a seat.\n\n\n\nNow let the HTTP client retry the first timeout automatically. Look at the third test. The client can spend both calls on 9 AM before the controller gets a chance to check 3 PM.\nI’d leave retries to the controller and enforce the limit in the HTTP client, just before each request goes out. Test those decisions separately. Does the controller choose 3 PM after the timeout? If we force a third attempt, does the client block it, even when a retry used up the second call?\nWe could run these tests for our fictional app with either a rule or a model in charge.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#the-cheapest-flight","href":"chapters/01-what-is-an-agent.html#the-cheapest-flight","title":"1  What Is an Agent?","section":"The cheapest flight","text":"The cheapest flight\nGo back to the two flights. This time you care only about price.\n\nFind me the cheapest available flight to Istanbul for tomorrow. Don’t book anything yet.\n\nFinding a seat at 9 AM used to be enough. Now the 3 PM flight could cost less. The controller needs to know that the goal has changed. If only the part that writes the reply knows, the search may end too soon.\nThere’s a problem. Our search tool tells us whether a flight has a seat. It gives us no prices.\nCan we still answer your question?\nSuppose the 9 AM flight is full. The 3 PM flight has a seat. We checked every flight, and only one is available. It must be the cheapest available flight. We can tell you which one it is, even though we can’t tell you the price.\nNow a seat becomes available at 9 AM too.\nOne more seat, and we’ve lost the answer.\nImagine the morning flight costs $100 and the afternoon flight costs $150. Now switch the prices. Everything the assistant can see stays the same. The correct answer changes.\n\nBoth flights have seats. I can check availability, but I can’t see the prices. I don’t know which flight is cheaper.\n\nThis is what I mean by judgment here. What conclusion does the evidence support? We can write the logic as a rule. If only one flight is available, we can identify the cheapest one. If both are available, we need to compare their prices.\nThat rule could help you even if you ran both searches yourself. Deciding what the evidence means and deciding what to do next are separate jobs.\nThis matters when we design the interface between the controller and the part that writes the reply. A single word like done hides two different facts.\n\nWhy did the search stop? We checked both flights.\nWhat did we establish? In one case we know which flight is cheapest. In the other we don’t.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#is-agency-a-spectrum","href":"chapters/01-what-is-an-agent.html#is-agency-a-spectrum","title":"1  What Is an Agent?","section":"Is agency a spectrum?","text":"Is agency a spectrum?\nOnly if we say what varies. We could let a model choose the first check, then the next check, then when to stop. Its control over the search grows. Its permission to book stays the same.\nRemember the last part of your request.\n\nDon’t book anything yet.\n\nYou asked the assistant to search and kept the booking decision. Now imagine a different app that can see prices and buy tickets. You pick the 9 AM flight and let the app buy a ticket if the price falls below $100. The app can spend money, but it can’t choose another flight.\nShavit and colleagues distinguish the ability to adapt from the ability to work independently.9 Kapoor and colleagues examine how supervision and system design affect what people call an agent.10 I’d keep four questions separate.\n\nIntelligence. Can the assistant understand an unfamiliar way of saying that you must leave before noon?\nAgency. Who decides whether to check the afternoon flight?\nAutonomy. How far can the assistant get before you need to help?\nAuthority. What have you allowed it to do?\n\nGiving the assistant a booking tool would make booking possible. It would still need your permission. The team that builds the app must enforce that limit.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#for-discussion","href":"chapters/01-what-is-an-agent.html#for-discussion","title":"1  What Is an Agent?","section":"For discussion","text":"For discussion\nWhen I see “agent” on a diagram, I try to finish the sentence We’ve put this system in charge of … Here I’d write finding a flight in at most two calls.\nImagine the assistant chooses each check, reads the result and decides when to stop. Before each call, you get two buttons, Approve and Reject. You can stop a call. You can’t choose a different one.\n\nIf every check needs your approval, who is directing the search?","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#footnotes","href":"chapters/01-what-is-an-agent.html#footnotes","title":"1  What Is an Agent?","section":"","text":"Stuart Russell and Peter Norvig, Artificial Intelligence: A Modern Approach, §2.1, pp. 32–34.↩︎\nStan Franklin and Art Graesser, Is it an Agent, or just a Program?, “The Essence of Agency”.↩︎\nRodney Brooks, Intelligence Without Reason, §6.2, PDF p. 21.↩︎\nHugging Face, What are agents?, agency table.↩︎\nAnthropic, Building effective agents, “What are agents?”.↩︎\nAnthropic, Building effective agents, “Workflow: Routing”.↩︎\nKarl J. Åström and Richard M. Murray, Feedback Systems, Chapter 1 summary.↩︎\nShunyu Yao and colleagues, ReAct, Figure 1 and §3.1.↩︎\nYonadav Shavit and colleagues, Practices for Governing Agentic AI Systems, §2.1.↩︎\nSayash Kapoor and colleagues, AI Agents That Matter, §1.1.↩︎","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html","href":"chapters/02-what-makes-an-agentic-system-good.html","title":"2  What Makes an Agentic System Good?","section":"","text":"Who is waiting?\nYou’re on the phone with a friend.\n“Which flight can you take to Istanbul tomorrow?”\nYou type the same request as before.\n“Give me 20 seconds,” you say as you press Send.\nAfter 9 seconds you see the answer.\nYou tell your friend.\nNow try another version of the assistant. It gives you exactly the same reply after 25 seconds.\nAt 20 seconds, all you can tell your friend is “I’m still checking.”\nRemember the approval buttons at the end of Chapter 1? Let’s try the second assistant with and without them. Both times it finds that 9 AM is full and then checks 3 PM.\nAssume each availability check takes 4 seconds and the app needs 1 more second to show the answer.\nImagine the team pauses its timer while the app waits for you. Its report says both versions took 9 seconds.\nYour friend kept waiting.\nThe team wants to know how long the software worked. You want to know whether you kept your promise.\nThat difference changes what we might fix. Even if the airline answered twice as fast, two approvals would still bring the total to 21 seconds.","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#who-is-waiting","href":"chapters/02-what-makes-an-agentic-system-good.html#who-is-waiting","title":"2  What Makes an Agentic System Good?","section":"","text":"Start searching. Your request gives the app permission to search. Two checks and the reply take 9 seconds.\nAsk before each check. It takes you 8 seconds to notice each question, read it and approve the check. That adds 16 seconds. You get the answer after 25 seconds.","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#what-should-the-requirement-say","href":"chapters/02-what-makes-an-agentic-system-good.html#what-should-the-requirement-say","title":"2  What Makes an Agentic System Good?","section":"What should the requirement say?","text":"What should the requirement say?\nAn engineer writes a suggestion on the board.\n\nCheck morning and afternoon flights at the same time.\n\nThat would give us an answer in 5 seconds. But if we make it a requirement, we rule out the 9-second design that already works.\nI’d start by asking who needs what.\nYou need an answer while your friend waits. The team needs to help many travelers with a limited number of API calls. These are architectural concerns. Each tells us whose problem the design needs to solve and why it matters.1\nWhich properties of the service matter here? You care about correctness and timeliness. The team cares about timeliness too. It also cares about resource efficiency, how much work the service does to help each traveler.\nWe call these properties quality attributes. One concern can involve several qualities. The same quality can matter to different people.\nHow fast is fast enough? I’d replace the line on the board with a scenario, using a technique from the Software Engineering Institute.2\n\nA traveler asks for a flight to Istanbul tomorrow and prefers the morning. The 9 AM flight is full. The 3 PM flight has a seat. Each check takes 4 seconds. The app must recommend 3 PM within 20 seconds of the traveler pressing Send. The airline’s replies must support the recommendation.\n\nThe measure is the time from pressing Send to seeing the recommendation. The target is 20 seconds. If your friend can wait a minute, we can change the target and keep the same measure.\n\nHow did the assistant know?\nImagine two assistants saying “The 9 AM flight is full. There’s a seat at 3 PM.”\nBoth checked the afternoon and found a seat. One got a reply saying the morning flight was full. The other got no reply and guessed.\nWe set up the test, so we know both answers are correct. Only one assistant had evidence for both claims.\nI’d record what was true and what the assistant had learned before it answered. A reply that arrives later can help us check a fact. It can’t justify an earlier guess.\n\n\nTwo ways to meet the deadline\nWe have two tactics for reducing latency. Running both checks in parallel can waste an API call. Skipping the extra approvals can let a mistake go unnoticed.\nOne pattern for parallel checks is Scatter-Gather. A coordinator starts both searches and combines the results.3\nWhat should the coordinator wait for? Suppose the first reply confirms a seat. If it’s on the 9 AM flight, we can answer immediately. If it’s on the 3 PM flight, we still need the morning result to know whether we can offer you your first choice.\nIn Chapter 1, stopping early saved an API call. Here it can save time, but both requests have already gone out.\nSuppose the airline charges 1 cent per API call. We run 100 independent tests. In 80 tests the 9 AM flight has a seat. In the other 20, only the 3 PM flight has a seat.\n\nCheck the morning first. Make 100 morning calls and 20 afternoon calls. Total cost is $1.20.\nCheck both in parallel. Make 200 calls. Total cost is $2.\n\nWhat do we get for the extra 80 cents?","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#nine-out-of-ten","href":"chapters/02-what-makes-an-agentic-system-good.html#nine-out-of-ten","title":"2  What Makes an Agentic System Good?","section":"Nine out of ten","text":"Nine out of ten\nA team tests ten requests. Nine answers are correct. Nine arrive within 20 seconds.\nHow many people get a correct answer in time?\nEvery traveler has a flight they can take. The first nine answers are correct and supported by the airline’s replies. Answer 10 recommends a full flight. Nine answers take 9 seconds each. One takes 25 seconds. Change which person waits.\n\n  Who waits 25 seconds?\n  \n    \n    Traveler 10\n    \n    Traveler 9\n  \n  \n    \n      12345\n      678910\n    \n    9 correct answers on time. Traveler 10 gets the wrong answer late. Everyone else gets the right answer in time.\n    8 correct answers on time. Traveler 9 gets the right answer too late. Traveler 10 gets the wrong answer on time.\n  \n\n\nIf traveler 10 waits 25 seconds, the wrong answer is also the late one. The other 9 travelers get the right answer in time.\nIf traveler 9 waits 25 seconds, traveler 9 gets the right answer too late. Traveler 10 gets the wrong answer on time. Only 8 travelers get the right answer in time.\n\nBoth cases have the same average response time, 10.6 seconds. Even the list of times from fastest to slowest looks the same. Yet when answer 9 is late, traveler 10 gets the wrong advice in time to use it.\nGoogle’s Site Reliability Workbook suggests measuring the share of events that meet a service objective.4 What counts as one event here? The airline handled two calls. You asked one question.\nI’d count requests where the answer was correct, supported by evidence and visible within 20 seconds. All three conditions must be true for the same request. Divide that count by the total number of requests with a suitable flight.\nUse the test data to decide when a suitable flight exists. Keep requests in the total even if the assistant refuses to answer or runs out of time. Otherwise it could improve its score by giving up on hard cases.\nI’d also count wrong recommendations that arrive in time to act on. This time I’d include all requests, even when both flights are full. An assistant that guesses and one that admits uncertainty can have the same success rate. They can cause very different problems for travelers.","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#full-marks-for-a-desk-lamp","href":"chapters/02-what-makes-an-agentic-system-good.html#full-marks-for-a-desk-lamp","title":"2  What Makes an Agentic System Good?","section":"Full marks for a desk lamp","text":"Full marks for a desk lamp\nCan an assistant act before the user gives permission and still pass a test? A shopper wants to replace a desk lamp in an order with the cheapest one available. They also want to know how much money they’ll get back.\nThis example comes from the published results of τ²-bench, a set of tests for conversational agents. GPT-4.1 played both the shopper and the assistant. The shop required the assistant to describe the change and get permission before making it.5\nIn one test, the assistant explained the change, got a yes, changed the order and reported success.\nIn a second test, the assistant changed the order first. The shop showed the cheaper lamp on the order. Then the assistant asked for permission.\nThe shopper said yes.\nThe assistant tried to make the same change again. The shop refused the second attempt. The assistant told the shopper it couldn’t change the order. They started discussing how to return the lamp.\nWhich lamp was in the order?\nThe cheaper one. In both tests.\nBoth earned full credit. For this task, the test checked the final database records and whether the assistant told the shopper about the $17.99 difference. The second assistant mentioned the right amount while asking for permission to do something it had already done.6\nThe test missed two questions. Did the shopper agree before the change? Did the assistant’s report match the shop’s record?\nTwo examples can show that a test misses a failure. They can’t tell us how often it happens.\nI’d keep the requests, approvals and replies from the shop in order. When a call fails, look for a record of any earlier success before telling the shopper what happened. The last error describes the last attempt. The shopper asked about the order.\nNow imagine your travel assistant reserves the last seat at 9 AM to make sure it stays available for you. You get an answer in 5 seconds. Someone else sees a full flight. You said, “Don’t book anything yet.”\nI’d give a search assistant access only to tools that read flight information. Then I’d try to make the controller reserve a seat. Check what reached the airline and whether any booking changed. Even one booking without permission deserves investigation, however good the other scores are.","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#seven-questions-for-a-design-review","href":"chapters/02-what-makes-an-agentic-system-good.html#seven-questions-for-a-design-review","title":"2  What Makes an Agentic System Good?","section":"Seven questions for a design review","text":"Seven questions for a design review\nSomeone on the team says, “We need better memory.”\nIt’s Thursday. Yesterday you said you preferred morning flights. You also checked the 9 AM flight for Friday and found a seat. Which of those facts should the assistant use today?\nRemembering your preference could save you a question. Relying on yesterday’s seat count could give you a wrong answer.\nDeciding what information to keep and use is part of context management. We can check two qualities of that information. Relevance asks whether the result is about the right flight. Freshness asks whether it’s recent enough to use.\nHere are seven questions I’d start with. The middle column names qualities we can assess. The last column shows how we could test them.\n\n\n\n\n\n\n\n\nWhat matters to people?\nQuality attributes\nA test to try\n\n\n\n\nWill the assistant respect a change in my plans?\nTask effectiveness\nMake 9 AM full. Change “I prefer mornings” to “I can only fly in the morning.” Does it stop recommending 3 PM?\n\n\nCan I trust the information about seats?\nRelevance and freshness\nGive it an old result for tomorrow and a new one for today. Does it claim to know that tomorrow’s flight has a seat?\n\n\nCan I still get help if one check fails?\nRobustness and recoverability\nGive no reply for 9 AM. Can it confirm 3 PM and say that 9 AM is still unknown?\n\n\nCan I control what the app does and shares?\nControllability and privacy\nCancel the search during the first call. Look for calls after cancellation. Check what personal data went to the airline.\n\n\nHow much work do I have to do?\nEase of use and clarity\nTime how long someone spends reading, approving and correcting. Ask which flight they can take.\n\n\nCan the team serve many people at once?\nTimeliness and resource efficiency\nSend 100 requests together. Count useful answers within 20 seconds and the cost of all calls, including failed ones.\n\n\nCan an engineer fix a problem quickly?\nDiagnosability and modifiability\nChange how the airline reports a full flight. Time how long it takes to find the cause, change the code and pass the tests again.\n\n\n\nEven a familiar term like reliability can cover several questions. Rabanser and colleagues distinguish consistency, robustness, predictability and safety.7 An assistant that always recommends 9 AM is perfectly consistent. It will still recommend 9 AM when the flight is full.\nI’d first rule out designs that act beyond the traveler’s permission. Then I’d compare useful answers and wrong recommendations. If the results are close, I’d look at how much work people have to do and how much the service costs to run.","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#when-is-a-question-worth-asking","href":"chapters/02-what-makes-an-agentic-system-good.html#when-is-a-question-worth-asking","title":"2  What Makes an Agentic System Good?","section":"When is a question worth asking?","text":"When is a question worth asking?\nYou already asked for a search. Neither check could change a booking. Would fewer questions always help?\nIn a study by Jieyu Zhou and colleagues, 48 people supervised simulated tasks such as filling a shopping cart. The researchers compared checking work as it happened with checking only at the end. They controlled when errors occurred. With an early error, checking along the way took about 29% less time overall. With a late error, it took about 4.5% more.8\nIf the assistant shops for the wrong meal, a question after the first item could save you the work of removing eleven more.\nTing Yan studied a different choice. One group set up four permission rules. Another reviewed actions one at a time. The first group saw about 11 requests for permission and the second saw about 18. Once Yan included setup time, it was unclear whether the rules saved people time. The first group also blocked a smaller share of actions outside the original task. Some participants may have wanted the extra actions.9\nThink about the flight date. If the app chose the wrong day, one question could prevent two useless calls. What would a second approval help you catch?\n\nWhich design would I choose?\nYou prefer the morning. I’d use the permission you gave, check 9 AM first and check 3 PM only if needed.\nRemember the extra 80 cents? For 80 people, both designs take 5 seconds. For the other 20, parallel calls reduce the wait from 9 seconds to 5. Everyone gets an answer in time either way.\nNow send all 100 requests together. The airline allows 150 API calls per minute. Checking the morning first takes 120 calls. Checking both in parallel takes 200.\n\n\nIf 50 people ask about the same last seat, all 50 could get accurate answers. Only one could book it. We’d need booking records to tell who got a ticket.\nNow remove the call limit and try a slower service. How long do you wait for an answer when the morning flight is full? Include 1 second to show the result.\n\n\n\nTime per check\nMorning first\nBoth at once\n\n\n\n\n4 seconds\n4 + 4 + 1 = 9 seconds\n4 + 1 = 5 seconds\n\n\n11 seconds\n11 + 11 + 1 = 23 seconds\n11 + 1 = 12 seconds\n\n\n\nWith 11-second checks, the same 80 cents gives 20 more people an answer in time.\nI’d test both designs with the same requests. Count useful answers, wrong recommendations and rejected calls. Measure the time people spend helping. I’d use parallel calls if more people got an answer in time without making others miss the deadline.","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#for-discussion","href":"chapters/02-what-makes-an-agentic-system-good.html#for-discussion","title":"2  What Makes an Agentic System Good?","section":"For discussion","text":"For discussion\nYou still prefer the morning. You tell the app your sister might come too. While it checks, she sends you a message. Now you know how many seats you need. The app doesn’t.\nThis time the airline tells us how many seats are left. There’s one seat at 9 AM and two at 3 PM. Checking one flight at a time took 8 seconds.\nThe assistant could ask, “Is your sister coming?” Allow 8 seconds to reply and 1 more to show the answer. That makes 17 seconds in total.\nOr it could answer after 9 seconds.\n\nIf you’re flying alone, take the 9 AM flight. If your sister is coming, take the 3 PM flight.\n\nA test that requires one flight would mark that answer wrong. A test that accepts any list of true facts might also accept the whole flight schedule.\n\nHow much of the decision can we leave to the traveler and still count the search as done?","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#footnotes","href":"chapters/02-what-makes-an-agentic-system-good.html#footnotes","title":"2  What Makes an Agentic System Good?","section":"","text":"ISO/IEC/IEEE 42030:2019, §3.6, “Concern” notes the overlap with quality attributes. We’re separating the questions we ask in a review. Timeliness can itself be someone’s concern.↩︎\nMario Barbacci and colleagues, Quality Attribute Workshops, third edition, §3.8, “Scenario Refinement”, PDF p. 23.↩︎\nFelix Bachmann, Len Bass and Mark Klein, Deriving Architectural Tactics, §2.2, PDF p. 18. Gregor Hohpe and Bobby Woolf, Enterprise Integration Patterns, “Scatter-Gather”.↩︎\nSteven Thurgood and David Ferguson, with Alex Hidalgo and Betsy Beyer, The Site Reliability Workbook, “What to Measure”.↩︎\nVictor Barres and colleagues, τ²-Bench. The published retail policy matches the one embedded in these runs.↩︎\nChristian Bartolo Burlò flagged the premature swap. I compared trials 0 and 1 of retail task 44 in the original GPT-4.1 results, 22 MB JSON. See entries 16–22 in each messages array, counting from zero, and reward_info. The simulated requests varied in wording.↩︎\nStephan Rabanser and colleagues, Towards a Science of AI Agent Reliability, Table 1.↩︎\nJieyu Zhou and colleagues, When Should Users Check?, §§6–7.1. Six of seven trials per participant included a scripted error. The percentages describe the trials grouped by error timing.↩︎\nTing Yan, Do User-Authored Permission Policies Improve Protection Against AI Agent Overreach?, preprint, Table 3 and §§8–9. The study analyzed 113 participants across three conditions. The two compared here differed in interface and permission design as well as prompt count.↩︎","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/03-when-should-an-agent-ask.html","href":"chapters/03-when-should-an-agent-ask.html","title":"3  When Should an Agent Ask?","section":"","text":"Who should finish the decision?\nYour sister sends you a message.\nBefore you can tell the travel app, it replies.\nThe app can’t read your messages. How did it know?\nIt still doesn’t know whether your sister is coming.\nYou asked for a flight to Istanbul for tomorrow. You told the assistant you might travel alone or with your sister. If she comes, you want to fly together.\nThere are still only two flights. You want 9 AM whenever there’s room for everyone. Otherwise, you’ll take 3 PM. If neither works, you want to know. You haven’t given the app permission to book.\nThe airline reports the number of seats left on one flight per call. With two seats at 9 AM, the assistant can make the same recommendation either way.\nThe assistant has enough information to choose a flight. It still can’t fill in the passenger count.\nNow someone buys one of those morning seats. You ask the app to check again, still without mentioning your sister’s message.\nWe’re back at the end of Chapter 2. There’s one seat at 9 AM and there are two at 3 PM. You know whether your sister is coming. The assistant has both results.\nHere’s the answer I’d want if I were on the phone with my friend.\nI’d count that as a complete answer to “What should I do in each case?” I’d also accept it for the original request. The assistant checked availability and applied my preference. I only have to use a fact I already know.\nWould you accept this reply too?\nIt gives me all the facts. It also leaves me to compare the flights. A test that checks for both seat counts would reward this reply and reject the one that actually recommends a flight.\nIvan Stelmakh and colleagues faced a related problem in ASQA. They wanted one answer to cover several interpretations of a question. In one test, they gave a reading comprehension model the passage and asked it a separate question for each interpretation.1\nI’d borrow the idea. Give one reader the instruction “You’re flying alone” and another “You’re traveling together.” Show each the reply and ask which flight to take. Count correct choices within 20 seconds of the original request. The clock now includes time spent reading and deciding.\nThat test could still let a timetable pass. If people use it just as quickly and accurately, I’d take the simpler design seriously.","crumbs":["<span class='chapter-number'>3</span>  <span class='chapter-title'>When Should an Agent Ask?</span>"]},{"objectID":"chapters/03-when-should-an-agent-ask.html#who-should-finish-the-decision","href":"chapters/03-when-should-an-agent-ask.html#who-should-finish-the-decision","title":"3  When Should an Agent Ask?","section":"","text":"If you’re flying alone, take 9 AM. If you’re both going, take 3 PM.\n\n\n\n\n9 AM has one seat left. 3 PM has two.\n\n\n\n\n\n\nWould people prefer a question?\nDongryeol Lee and colleagues compared two ways to answer an ambiguous question. One showed answers for each interpretation. The other asked the reader which meaning they intended before giving one answer.2\nThree people judged each question. Look at the 20 questions with just two interpretations. For 14 of the 20, a majority preferred being asked first. For the other six, a majority preferred seeing both answers.3\nI’d assumed that avoiding another turn made the job easier. This result gives me a reason to check. The study measured preference. It didn’t time people choosing a flight. The example screen lists separate questions and answers, while our reply is two short sentences. I’d test the actual wording before choosing a default.\nNow you make the request more specific.\n\nPick one flight for me. Ask me if you need to.\n\nWith one seat at 9 AM and two at 3 PM, the assistant should ask how many seats you need. Recommending 3 PM to everyone would get you both on a flight, but if you were alone it would ignore your morning preference.","crumbs":["<span class='chapter-number'>3</span>  <span class='chapter-title'>When Should an Agent Ask?</span>"]},{"objectID":"chapters/03-when-should-an-agent-ask.html#who-decides-when-to-ask","href":"chapters/03-when-should-an-agent-ask.html#who-decides-when-to-ask","title":"3  When Should an Agent Ask?","section":"Who decides when to ask?","text":"Who decides when to ask?\nSuppose we start the search with a form. We mark the destination, date and passenger count as required. A missing count now stops the search before we’ve made a single call.\nAmazon Lex, for example, lets us mark a slot as required or optional and use application logic to decide what happens next.4 I’d make the count optional at the start of this search. The airline can tell us how many seats are left without knowing how many we need.\nThe controller still has to decide whether to ask later. What would we do differently if we knew?\nEric Horvitz described a scheduling assistant called LookOut. When you opened an email, it could wait, ask whether you wanted help or offer help directly. His design compared the costs and benefits of all three actions, including the cost of interrupting you.5\nWe can make a simpler comparison here. Suppose you’ve asked for one recommendation. Run the same selection rule twice, once for one traveler and once for two.\n\nIf both cases lead to the same decision, give that answer. If they lead to different decisions, ask. If we can’t tell yet, look at what another check could settle.\n\nTry it before the afternoon result arrives. The airline has just told you how many seats are left at 9 AM. Do you already know whether the assistant needs to ask?\n\n  Seats left at 9 AM\n  \n    \n    2 or more\n    \n    1 seat\n    \n    0 seats\n  \n  \n    No need to ask. Recommend 9 AM. There’s room for everyone either way.\n    Ask now. If you’re alone, take 9 AM. If you’re together, the assistant needs to check 3 PM.\n    Check 3 PM first. The passenger count matters only if there’s exactly one seat on that flight.\n  \n\n\nTwo or more seats. No need to ask. Recommend 9 AM. There’s room for everyone either way.\nOne seat. Ask now. If you’re alone, take 9 AM. If you’re together, the assistant needs to check 3 PM.\nNo seats. Check 3 PM first. The passenger count matters only if there’s exactly one seat on that flight.\n\nWith one morning seat, anyone flying alone should take 9 AM. Two people can already rule it out. We know we need to ask before we know which flight to recommend.\n\n\nSuppose the morning call times out and 3 PM has two seats. Asking you for a passenger count can’t tell us whether 9 AM has room. We can offer 3 PM and say we couldn’t check your first choice.\n\nWhat should the assistant remember?\nGive two assistants the same request to pick one flight. Both recommend 9 AM when two seats are available.\nThe first assistant used a default of one passenger and saved it. The second kept both possibilities open.\nWhat happens when you ask them to check again and only one morning seat remains? The first assistant recommends 9 AM again. The second asks how many seats you need.\nBoth assistants passed the first test. The second search exposed the invented fact.\nA similar failure shows up in research on generating SQL. In the AskWise preprint, Yuru Liang and colleagues describe two queries for song titles. One reads track_name, the other composition_name. Both return the same list. Swapping two values in one column changes just one of the lists.6\nThe researchers ran this kind of test on 1,206 eligible cases from the AmbiQT benchmark. In 424, the two reference queries agreed before the swap and disagreed afterward.7 The researchers changed the data on purpose. The counts tell us what this test can uncover. They don’t estimate how often a deployed assistant gets a query wrong.\nI’d keep three things separate in the app’s state.\n\n\n\n\n\n\n\nWhat the app knows\nWho can change it?\n\n\n\n\nOne or two people may travel.\nYou can tell the assistant how many seats you need.\n\n\nThe airline reported two seats at 9 AM.\nA new check can replace that observation.\n\n\nRecommend 9 AM for either group.\nThe controller recomputes this when either input changes.\n\n\n\nThe model can interpret “She’s coming” if you tell the app. The controller applies the flight preference to the possible group sizes. It can pass the reply writer a recommendation with the passenger count still unknown.\nA reply of “Two” settles the passenger count. The assistant still has no permission to book.\n\n\nWhen I’d ask first\nI said I’d make the passenger count optional. Change one thing about the airline API and I’d make it required.\nKeep the two-call limit from Chapter 1. Now each call takes a flight and a group size and returns just yes or no. Can that many people take this flight?\nSuppose we check 9 AM for one passenger. The airline says yes. Then you tell us you need two seats.\nAll three answers are still possible. There might be two seats at 9 AM. There might be room for two only at 3 PM. Or neither flight might have room for both of you.\nWe have one yes-or-no call left and three answers to distinguish.\nTry checking for two seats first. If the airline says no and you’re flying alone, we have the same problem. The flight we checked might have one seat or none. Starting with 3 PM leaves the same uncertainty.\nIf we promise a correct decision in two calls, I’d ask how many seats you need before making either call. Then one check per flight is enough.","crumbs":["<span class='chapter-number'>3</span>  <span class='chapter-title'>When Should an Agent Ask?</span>"]},{"objectID":"chapters/03-when-should-an-agent-ask.html#how-much-does-it-cost-to-wait","href":"chapters/03-when-should-an-agent-ask.html#how-much-does-it-cost-to-wait","title":"3  When Should an Agent Ask?","section":"How much does it cost to wait?","text":"How much does it cost to wait?\nGo back to the API that returns seat counts. We can avoid asking unnecessary questions again. What does that cost?\nKeep the request for one recommendation. Can the app show one correct answer within 20 seconds of your request? We include the time you spend replying. This time the clock stops when the answer appears, before you read it.\nEach check takes 4 seconds, you take 8 seconds to answer a question and the app takes 1 second to display its reply. You know the passenger count when asked. Each search can make up to two calls. They can overlap. The airline always replies and the seat counts stay fixed during a search.\nHere are all the cases. In the table, 2 means two or more seats. Ask marks the cases where the right answer depends on the passenger count.\n\n\n\nSeats at 9 AM\n3 PM full\n1 seat at 3 PM\n2 seats at 3 PM\n\n\n\n\n0\nNeither\nAsk\n3 PM\n\n\n1\nAsk\nAsk\nAsk\n\n\n2\n9 AM\n9 AM\n9 AM\n\n\n\nTry the top row. When the morning is full and the afternoon has one seat, the two possible answers are 3 PM and neither. Both are decisions the app must be able to report.\nI ran a small simulation. I tried every cell twice, once for a traveler flying alone and once for two people flying together. That gives us 18 searches. The controller starts each one with the same request. It learns the seat counts only through calls and the passenger count only by asking.\nI tried three policies.\n\nAsk at the start. Ask you and check 9 AM at the same time. Wait for both replies. Check 3 PM only if the morning flight can’t take everyone.\nWait for evidence. Check 9 AM first. With two seats, stop. With one seat, ask and wait for your reply before deciding whether to check 3 PM. With no seats, check 3 PM and ask only if it has one seat.\nCheck both. Start both calls together. Ask only in the four cells marked Ask.\n\nI repeated the simulation with 6-second calls, keeping everything else the same. Each policy chose the right answer in all 18 searches at both speeds. We count “neither” as correct when both flights have too few seats.\n\n\n\nPer 18 searches\nAsk at the start\nWait for evidence\nCheck both\n\n\n\n\nCalls\n27\n27\n36\n\n\nQuestions\n18\n8\n8\n\n\nOn time with 4 s calls\n18\n18\n18\n\n\nOn time with 6 s calls\n18\n13\n18\n\n\n\nCall and question counts stayed the same at both speeds. We gave every case equal weight. The times are assumptions. We haven’t measured an airline, a model or a traveler.\nWith 4-second calls I’d wait for evidence. It saves ten questions compared with asking at the start and nine calls compared with checking both. Everyone gets an answer on time.\nWith 6-second calls, waiting for evidence makes five answers late. Let’s find out who had to wait.\n\nThree of the five\nIn three searches, two people want to travel and there’s one seat at 9 AM. The assistant checks the morning, asks you, then checks the afternoon. That takes 6 + 8 + 6 + 1 = 21 seconds.\nWe already know we need to ask. What if we check 3 PM while you reply? Both start at second 6. The airline replies at 12, you reply at 14 and we can show the answer at 15 seconds.\nI ran that variation too. It brings us from 13 to 16 answers on time with the same eight questions. Calls rise from 27 to 30. The three extra calls are for people who turn out to be flying alone when there’s one morning seat.\nFor the last two late answers, the morning flight is full. Here we have a different problem.","crumbs":["<span class='chapter-number'>3</span>  <span class='chapter-title'>When Should an Agent Ask?</span>"]},{"objectID":"chapters/03-when-should-an-agent-ask.html#the-decision-at-five-seconds","href":"chapters/03-when-should-an-agent-ask.html#the-decision-at-five-seconds","title":"3  When Should an Agent Ask?","section":"The decision at five seconds","text":"The decision at five seconds\nLook at just one search. The morning flight is full. There’s one seat at 3 PM.\nThe first check finishes after 6 seconds. The afternoon check takes us to 12. Now we ask. Your reply arrives at 20 seconds. We show the answer at 21.\nWe could ask while checking the afternoon. But what if that flight has two seats? We’ve interrupted you for an answer we won’t use.\nSuppose we want to meet the deadline in every case and ask only when your reply changes the decision. Work backward.\n\nWe need 1 second to show the answer, so we need your reply by second 19.\nYou need 8 seconds to reply, so we must ask by second 11.\nThe airline needs 6 seconds to reply, so we must start the afternoon check by second 5.\n\n\nAt second five, we still don’t know whether we need the afternoon flight.\nCould we check 3 PM first? A single afternoon seat still leaves two possibilities. If the morning has two seats, we should recommend 9 AM without asking. If it’s full, we need to ask.\nIn this case we need both results to justify the question. At second five, no result has arrived in any of the 18 searches. They all look the same to the controller. To keep both promises, it has to start both calls in every search.\nThat’s why I’d spend the nine extra calls if capacity allows. I’d start them together. Waiting five seconds buys us nothing when every call takes exactly six.\nThis is speculative execution. We start work before we know we’ll use it. Jiawei Zhou and colleagues studied a related choice in spoken dialogue. They simulated starting parts of a program while a person was still speaking and measured how much waiting time they could save for the extra calls.8\nI’d let the controller do this with the two availability checks. Reserving a seat while waiting for your reply would take that seat away from another traveler.","crumbs":["<span class='chapter-number'>3</span>  <span class='chapter-title'>When Should an Agent Ask?</span>"]},{"objectID":"chapters/03-when-should-an-agent-ask.html#for-discussion","href":"chapters/03-when-should-an-agent-ask.html#for-discussion","title":"3  When Should an Agent Ask?","section":"For discussion","text":"For discussion\nThe airline changes one rule. It now accepts only one request at a time for each search. Each call still takes 6 seconds.\nWe check 9 AM first. In six of our searches the morning flight is full. At second 6, we start checking 3 PM.\nIf we wait for the result, four people get their answers at second 13. We ask the other two how many seats they need and show their answers at second 21.\nIf we ask all six people while we check, even the last answer arrives by second 15. Four people get a question we could have avoided.\nYou asked for one recommendation. Your friend is still waiting.\n\nWould you interrupt four people to keep two others from waiting one second past the deadline?","crumbs":["<span class='chapter-number'>3</span>  <span class='chapter-title'>When Should an Agent Ask?</span>"]},{"objectID":"chapters/03-when-should-an-agent-ask.html#footnotes","href":"chapters/03-when-should-an-agent-ask.html#footnotes","title":"3  When Should an Agent Ask?","section":"","text":"Ivan Stelmakh and colleagues, ASQA: Factoid Questions Meet Long-Form Answers, §4.1, “Disambig-F1”.↩︎\nDongryeol Lee and colleagues, Asking Clarification Questions to Handle Ambiguity in Open-Domain QA, §5.↩︎\nLee and colleagues, Appendix C.1 and Figures 8 and 9a. Each of the 20 batches included one question with two interpretations. I converted the reported 70% and 30% to counts of questions.↩︎\nAmazon Lex V2 Developer Guide, Slots, especially slot prompts, conditional branching and optional slots.↩︎\nEric Horvitz, Principles of Mixed-Initiative User Interfaces, “Decision Making Under Uncertainty” and “Dialog as an Option for Action”.↩︎\nYuru Liang, Guangyinan Mei and Miles Fan, AskWise: Execution-Guided Clarification of Intent and Data in Text-to-SQL, preprint, Appendix F.3.↩︎\nLiang and colleagues, §5.4, “Sensitivity to Repairs”. The experiment used the column-synonym subset and kept the two reference queries fixed.↩︎\nJiawei Zhou and colleagues, Online Semantic Parsing for Latency Reduction in Task-Oriented Dialogue, Figure 1 and §§5–6.3.↩︎","crumbs":["<span class='chapter-number'>3</span>  <span class='chapter-title'>When Should an Agent Ask?</span>"]},{"objectID":"chapters/04-can-the-agent-try-the-other-flight.html","href":"chapters/04-can-the-agent-try-the-other-flight.html","title":"4  Can the Agent Try the Other Flight?","section":"","text":"What happened in those five seconds?\n“Why did you hold four seats?” your sister asks.\nShe shows you two messages from the airline.\nYou check what you wrote in the travel app.\nYou’ve both asked for updates. The airline holds seats for ten minutes, free of charge. While you decide whether to buy, nobody else can take them.\nAn engineer checks the requests. The app asked for 9 AM once. It asked for 3 PM once. The airline carried out each request exactly once.\nWhere should we have enforced the word one?\nAt 5:59:50, the app sends the request for 9 AM. At 5:59:55, it stops waiting for a reply. The agent checks your holds with the airline.\nThe list is empty.\nThink back to Chapter 1. The agent has time for one more request. Should it try the morning again or move on to the afternoon?\nLast time we were checking availability. This time a request can take seats away from someone else.\nSuppose the airline shows every hold the moment it starts. There’s no delay in updating the list. At 5:59:55 the first request could still be on its way. It could also be lost.\nLet’s follow the request that’s still on its way. Both flights have four seats left. The morning request will reach the airline at 5:59:59. The agent has no way to see that. A new request would get there a second earlier, at 5:59:58.\nThe airline recognizes a repeated request by its ID, even if the two copies arrive in reverse order. A retry of 9 AM uses the original ID. A request for 3 PM gets its own.\nHere’s how your sister got those two messages.\nThe list gave the right answer to “Do I have a hold?” It left one question open.\nCan my first request still succeed?\nMove the check one second later. The list is still empty. Keep checking until the morning request arrives and you’ll find it. But if that request was lost, when would you stop checking?","crumbs":["<span class='chapter-number'>4</span>  <span class='chapter-title'>Can the Agent Try the Other Flight?</span>"]},{"objectID":"chapters/04-can-the-agent-try-the-other-flight.html#what-happened-in-those-five-seconds","href":"chapters/04-can-the-agent-try-the-other-flight.html#what-happened-in-those-five-seconds","title":"4  Can the Agent Try the Other Flight?","section":"","text":"What do you do at 5:59:55?\n  \n    \n    Wait\n    \n    Retry 9 AM\n    \n    Try 3 PM\n  \n  \n    One hold at 9 AM. The original request gets through at 5:59:59. The app still has no reply.\n    One hold at 9 AM. The retry gets there first, at 5:59:58. A second later the airline recognizes the same request ID.\n    Two holds. At 5:59:58 the airline holds seats for 3 PM. A second later it holds seats for 9 AM. Both request IDs are valid.\n  \n\n\nWait. One hold at 9 AM. The original request gets through at 5:59:59. The app still has no reply.\nRetry 9 AM. One hold at 9 AM. The retry gets there first, at 5:59:58. A second later the airline recognizes the same request ID.\nTry 3 PM. Two holds. At 5:59:58 the airline holds seats for 3 PM. A second later it holds seats for 9 AM. Both request IDs are valid.\n\n\n\n\n\n\n\nAn agent that checked twice\nIn an experiment by Jiapeng Li, an agent had to publish a software release announcement on two social networks. Its request to post on LinkedIn timed out. The agent posted on Weibo, checked recent LinkedIn posts, tried LinkedIn again and checked the posts a second time.1\nIt told the team about the release and marked the task complete. Then the original request took effect. There were two copies of the announcement on LinkedIn.\nLi used simulated services and deliberately delayed that first post by 90 seconds. The trace shows how a duplicate can happen. It tells us little about how often that happens on a real service.2\nWhat would have helped that agent? The service could recognize a second copy of the same request and return the result it had already saved. That’s one way to implement the Idempotent Receiver pattern.3\nOur airline already does that. We still have four seats.","crumbs":["<span class='chapter-number'>4</span>  <span class='chapter-title'>Can the Agent Try the Other Flight?</span>"]},{"objectID":"chapters/04-can-the-agent-try-the-other-flight.html#is-trying-3-pm-a-retry","href":"chapters/04-can-the-agent-try-the-other-flight.html#is-trying-3-pm-a-retry","title":"4  Can the Agent Try the Other Flight?","section":"Is trying 3 PM a retry?","text":"Is trying 3 PM a retry?\nImagine the app crashes after sending the morning request. When it restarts, the agent says, “I’ll try again.”\nWhich call should the controller send?\n\nA retry asks for the same change again. A fallback asks for a different change that could still meet the goal.\n\nTwo attempts to hold the same morning seats can share a request ID. The controller has to save that ID before the first send so it can recover it after the crash. The airline has to remember the result for as long as a copy can still take effect.\nCould we give both flights the same idempotency key and let the airline work it out?\nLook at two real API contracts. Stripe’s v1 API compares the parameters of a repeated request with the original ones. Changing them while reusing the key can give you an error.4\nAmazon EC2 lets you specify an Availability Zone when launching an instance. Ask for one instance in one zone, then ask for one in another zone in the same Region. Even with the same client token, you can get an instance in each zone.5\nIn a design review, I’d ask the team to finish this sentence.\n\nWe guarantee at most one ______ per ______.\n\nThe airline guarantees at most one hold per request ID. You asked for at most one hold across both flights.\nAn agent can change its plan, pick a different flight and call a different tool. Your limit still applies to the whole task.","crumbs":["<span class='chapter-number'>4</span>  <span class='chapter-title'>Can the Agent Try the Other Flight?</span>"]},{"objectID":"chapters/04-can-the-agent-try-the-other-flight.html#who-can-promise-one-hold","href":"chapters/04-can-the-agent-try-the-other-flight.html#who-can-promise-one-hold","title":"4  Can the Agent Try the Other Flight?","section":"Who can promise one hold?","text":"Who can promise one hold?\nIf the airline offered one operation that took both flights and followed your five-second rule, I’d use it. The agent could hand over the choice. There’d be no reason to make the app manage two requests.\nSuppose the app has to choose the next flight. Here’s the contract I’d ask the airline for.\nThe controller saves your instruction before the first call. It records the two travelers, the date, the flights, when each becomes acceptable and the cutoff. The only action you approved is a free hold. Both requests carry the same instruction ID.\nThe airline now has two questions to answer.\n\nHave I seen this request before? The request ID stays the same when the agent retries 9 AM.\nHave I already held seats for this instruction? The instruction ID stays the same when the agent switches flights.\n\nSuppose each request checks the instruction, sees that it’s still open and then sets aside two seats. We’re back to four seats. Giving both requests the same instruction ID helped us find the mistake. How do we prevent it?\nI’d have the airline record the chosen flight only if the instruction is still open. That conditional update and the change to seat inventory belong in one transaction. If there are too few seats, the transaction fails and the other flight can still succeed. When two requests compete, only one can change the instruction from open to held.6\nThe travel app can use its own database to decide which worker may send a request. Once the request has left the app, the airline decides whether it can still take effect.\n\n\nReleasing the extra seats later would help the next traveler. It would still leave a period when you had two holds. A test that counts only active holds at the end could miss the mistake.\n\nWhat should the agent tell you?\nMove one event in the picture. The morning request now reaches the airline at 5:59:57, just before the afternoon request.\nThe app has already seen the empty list and sent the request for 3 PM. The airline holds the morning seats. When it receives the afternoon request, it finds a hold for the same instruction and returns the receipt.\nThe last tool call says 3 PM. The receipt says 9 AM.\nI’d give the part of the assistant that writes the reply the flight, passenger count, start time and expiry from the receipt. Then I’d check what it tells you.\n\nThe airline held two seats on the 9 AM flight. The hold started at 5:59:57 PM and expires at 6:09:57 PM.\n\nNow restart the agent between the two requests. Have it propose 3 PM as a new plan. Can it get a fresh instruction ID just by calling the tool again?\nI’d let the model propose a flight. The controller checks that it’s allowed and attaches the saved instruction ID. I’d leave that ID out of the arguments the model can supply. Only you can authorize another hold.","crumbs":["<span class='chapter-number'>4</span>  <span class='chapter-title'>Can the Agent Try the Other Flight?</span>"]},{"objectID":"chapters/04-can-the-agent-try-the-other-flight.html#which-design-gets-you-seats","href":"chapters/04-can-the-agent-try-the-other-flight.html#which-design-gets-you-seats","title":"4  Can the Agent Try the Other Flight?","section":"Which design gets you seats?","text":"Which design gets you seats?\nI ran a small simulation. Each run starts with four seats on each flight. The original reply never arrives. At 5:59:55 the app sees an accurate list of your holds. If it sees a hold, it stops.\nOtherwise, it can wait, retry 9 AM or try 3 PM. I ran the afternoon choice twice, once with the airline checking each request ID on its own and once with the shared limit.\nFor this test the lookup takes no time. A second request reaches the airline three seconds later, at 5:59:58, and the app gets the reply immediately. There’s no time for a third attempt.\nThe table shows which holds the airline created. The app can’t see everything in this table.\n\n\n\nFirst request\nWait\nRetry 9 AM\nTry 3 PM\nTry 3 PM with limit\n\n\n\n\nHeld at 5:59:54\n9 AM\n9 AM\n9 AM\n9 AM\n\n\nArrives at 5:59:59\n9 AM\n9 AM\nBoth\n3 PM\n\n\nLost\nNone\n9 AM\n3 PM\n3 PM\n\n\nLost, 9 AM fills\nNone\nNone\n3 PM\n3 PM\n\n\nLost, 3 PM fills\nNone\n9 AM\nNone\nNone\n\n\n\nIn the last two rows, another group takes the remaining seats on one flight at 5:59:56. At the moment the agent chooses, those two cases look identical.\nIn one case switching gets you seats. In the other, you’d have been better off retrying the morning. The shared limit makes switching safe. It can’t tell the agent which flight will fill up first.\nI’d rule out switching on an empty list with only a request ID. It breaks your limit in the second row. With no other evidence, I’d retry 9 AM. It was your first choice.\nNow suppose there were only two morning seats left when we started. The airline reports “9 AM is full.” Your own request could have taken the last seats. I’d want the shared limit before switching on that evidence.\nNow change the reply to “We rejected your 9 AM request. It can never create a hold.” I’d switch even with the simpler API. If we can always get that final answer in time, I’d spare the airline the work of coordinating the two flights.\nI chose these five cases to tell the designs apart. They give us no estimate of how often either flight fills up.\n\nWhat would I measure?\nFor controllability, count every hold the airline created for each instruction, including any it later released. At most one may start, and it must start before six.\nFor recoverability, lose the first reply. Before six, how often does the app have a receipt for the right flight and the airline have exactly one hold?\nWaiting succeeded once in five cases. Look at the second row. Waiting and retrying both get you 9 AM. With no further checks, only the retry gives the app a receipt. A test that looks only at the seats would give both designs the same score.\nRetrying 9 AM and switching with the shared limit each succeeded four times out of five. They failed in different cases. Which failure are your travelers more likely to face?","crumbs":["<span class='chapter-number'>4</span>  <span class='chapter-title'>Can the Agent Try the Other Flight?</span>"]},{"objectID":"chapters/04-can-the-agent-try-the-other-flight.html#what-has-to-happen-before-six","href":"chapters/04-can-the-agent-try-the-other-flight.html#what-has-to-happen-before-six","title":"4  Can the Agent Try the Other Flight?","section":"What has to happen before six?","text":"What has to happen before six?\nThe app sends a request at 5:59:55. The airline puts it in a queue. At exactly 6:00:00 a worker finds two free seats.\nCan it hold them?\nYou said before six. I’d have the airline check its clock at the moment it creates the hold. The request carries the exact date, time and time zone. Sending it on time doesn’t meet that condition.\nA timeout tells us when the app stopped waiting. For example, gRPC can report that a deadline expired even when the operation succeeded. Cancelling the call leaves changes already made in place.7\nI moved the second request in the simulation to exactly 6:00:00. If the first request was lost, there was no hold. If the first one had succeeded a second earlier, the airline could still return its receipt. Nothing new was held at six.\nIf the airline has no way to enforce the cutoff, even the first request could start a hold too late. I’d leave the seats alone unless you changed that condition.\n\nCan we use the deadline to make switching safe?\nSuppose the two flights are on different airlines. Each can enforce a cutoff, but they have no shared record of your instruction.\nGive the morning request a 5:59:55 cutoff. Ask the morning airline for a final result at that cutoff. Its answer has to include every hold that started before 5:59:55.\nNow an empty result tells us something new. The first request hasn’t succeeded and its time is up. We can safely try the other airline. If the check itself times out, we still don’t know.\nI tried this with the morning request that arrives at 5:59:59. As before, the lookup took no time. Both the shared limit and the earlier cutoff got you 3 PM. Then I let another group take the afternoon seats at 5:59:56.\nWith a shared limit, the airline held the morning seats at 5:59:59. With the earlier cutoff, you got neither flight.\nIn both runs the app got the same message at 5:59:58.\n\nWe couldn’t hold seats on the 3 PM flight.\n\nWith the earlier cutoff, the agent can now tell you that you have no hold. With the shared limit, it has to say something different.\n\nI couldn’t get 3 PM. I’m still checking whether the airline held seats for 9 AM.\n\nI’d have the controller answer “Did the airline create a hold?” before passing the result to the reply writer.\n\nYes. We have a receipt. Check the expiry before saying you can still use the hold.\nNo. We can rule out every request, including any still on the way.\nUnknown. We have no receipt and at least one request could still succeed or have succeeded.\n\nIn that last case I’d check the airline’s record again at six. If the check fails, tell both travelers what’s still unknown. The time to start a hold can pass while you still need the answer.","crumbs":["<span class='chapter-number'>4</span>  <span class='chapter-title'>Can the Agent Try the Other Flight?</span>"]},{"objectID":"chapters/04-can-the-agent-try-the-other-flight.html#for-discussion","href":"chapters/04-can-the-agent-try-the-other-flight.html#for-discussion","title":"4  Can the Agent Try the Other Flight?","section":"For discussion","text":"For discussion\nAt the end of Chapter 3 we could interrupt four people to keep two others from missing a deadline by one second. What would those two people lose by waiting?\nYour sister has an answer. She has until 6:01 to buy two train tickets. The purchase can take a minute. Once she presses Buy, she can’t get the money back.\n\nI’ll check my phone at six. If I don’t see a flight confirmation, I’ll buy the train tickets.\n\nThe airline holds your seats at 5:59:59. The app tells you both at 6:00:01. Your sister has already pressed Buy.\nNow suppose the airline sends confirmations as soon as it can. It also offers a guarantee. Pick a cutoff for new holds and you’ll both know the final result within two seconds of that cutoff. To be sure you know by six, you set the cutoff to 5:59:58.\nI ran the table again. Only the first row still got seats. Every second attempt arrived at exactly 5:59:58. That’s too late to start a hold.\nKeep the original cutoff and a second attempt might still get you a flight in time. If the confirmation comes too late, you’ll take the train. Two seats on the plane will be unavailable to other travelers for ten minutes.\n\nWould you give up a second chance at the flight to be sure your sister knows the answer by six?","crumbs":["<span class='chapter-number'>4</span>  <span class='chapter-title'>Can the Agent Try the Other Flight?</span>"]},{"objectID":"chapters/04-can-the-agent-try-the-other-flight.html#footnotes","href":"chapters/04-can-the-agent-try-the-other-flight.html#footnotes","title":"4  Can the Agent Try the Other Flight?","section":"","text":"Jiapeng Li, Where Does Exactly-Once Live?, preprint, Appendix C, “A late commit lands after a careful retry”. The trace abbreviates the calls. It shows when the agent checked, without listing the posts it saw.↩︎\nLi, §4, Table 1 and Table 2, the late timeout. The simulated publishing tool offered an idempotency key on Mastodon only.↩︎\nGregor Hohpe and Bobby Woolf, Idempotent Receiver. Unmesh Joshi describes saving the response. Li states the assumptions for retrying with a key in Proposition 2.↩︎\nStripe API reference, Idempotent requests, API v1. The check applies while the service retains the key.↩︎\nAmazon EC2 Developer Guide, RunInstances idempotency, “Zonal idempotency”.↩︎\nFor one way to combine conditional writes, see the Amazon DynamoDB Developer Guide, TransactWriteItems API. The airline and its cutoff rule are our example.↩︎\ngRPC, Status Codes, DEADLINE_EXCEEDED and Core concepts, “Cancelling an RPC”.↩︎","crumbs":["<span class='chapter-number'>4</span>  <span class='chapter-title'>Can the Agent Try the Other Flight?</span>"]},{"objectID":"chapters/05-what-should-an-agent-remember.html","href":"chapters/05-what-should-an-agent-remember.html","title":"5  What Should an Agent Remember?","section":"","text":"Two messages, one receipt\n“When did I say I like afternoon flights?”\nThe assistant shows you the note it saved.\nYou open the conversation. There were four more words.\nThe app even has the receipt. The airline held two seats for you and your sister on the 3 PM flight to Istanbul.\nEvery detail on that receipt is correct. How did 3 PM become your favorite flight?\nYou and your sister are planning two trips to Istanbul. The first is this Friday. You’re going again next month. On both dates you can fly at 9 AM or 3 PM.\nYou’ve already told the app what to do when both flights have room.\nNow try two versions of the conversation about Friday. Change just the beginning of one message.\nIn each version you then ask the assistant to put two seats on hold for Friday. Both flights have room. The airline holds the afternoon seats. Ten minutes later the hold expires.\nThe next day you open the trip for next month.\nBoth flights have room next month. After “this trip only,” you should get 9 AM. After “from now on,” you should get 3 PM.\nSuppose the controller can see the original 9 AM setting, the receipt and the new search results. It has no record of the message that led to the hold. What could it do differently in the two cases?\nIt gets the same inputs both times. We could replace the model or give it more time to think. It would still have to ask you, find another record or guess.\nThe receipt tells us what happened. It can’t tell us what to repeat.\nThink back to the price question in Chapter 1. The airline gave us seat counts and we needed prices. This time you gave us exactly what we needed. We lost it between the conversation and the next search.","crumbs":["<span class='chapter-number'>5</span>  <span class='chapter-title'>What Should an Agent Remember?</span>"]},{"objectID":"chapters/05-what-should-an-agent-remember.html#two-messages-one-receipt","href":"chapters/05-what-should-an-agent-remember.html#two-messages-one-receipt","title":"5  What Should an Agent Remember?","section":"","text":"For Istanbul, I prefer 9 AM. Save that for future trips.\n\n\n\nFor this trip only, I prefer 3 PM.\n\n\nFrom now on, I prefer 3 PM.\n\n\n\n\nCheck both flights for the two of us. Which one would you recommend?","crumbs":["<span class='chapter-number'>5</span>  <span class='chapter-title'>What Should an Agent Remember?</span>"]},{"objectID":"chapters/05-what-should-an-agent-remember.html#where-does-this-trip-end","href":"chapters/05-what-should-an-agent-remember.html#where-does-this-trip-end","title":"5  What Should an Agent Remember?","section":"Where does “this trip” end?","text":"Where does “this trip” end?\nSuppose we save two things. Your usual choice for Istanbul goes in your profile. An exception goes in the chat where you made it.\nLangGraph, for example, can keep state for a conversation thread and share longer-term memories across threads.1\nFor a travel app that opens a separate chat for each trip and always brings you back to it, I’d consider that enough.\nNow give the app two features. You can open a trip in a new chat. You can also switch trips without leaving the chat.\nYour usual choice is 9 AM. You asked for 3 PM for this trip only, while looking at Friday. Both flights have room on both dates.\nTry changing just the chat. Then put it back and change just the trip. One assistant saves your exception with the chat. The other saves it with the trip.\n\n  \n    Which trip?\n    \n      \n      This Friday\n      \n      Next month\n    \n  \n  \n    Which chat?\n    \n      \n      Original chat\n      \n      New chat\n    \n  \n  \n    Both recommend 3 PM. You’re in the chat where you made the exception, looking at the trip it was for.\n    By chat, 9 AM. By trip, 3 PM. The new chat has lost the exception. You still want 3 PM on Friday.\n    By chat, 3 PM. By trip, 9 AM. The original chat carries Friday’s exception into next month. You wanted your usual 9 AM.\n    Both recommend 9 AM. You’ve changed both the trip and the chat. The two designs agree again.\n  \n\n\nFriday, original chat. Both recommend 3 PM. You’re in the chat where you made the exception, looking at the trip it was for.\nFriday, new chat. By chat, 9 AM. By trip, 3 PM. The new chat has lost the exception. You still want 3 PM on Friday.\nNext month, original chat. By chat, 3 PM. By trip, 9 AM. The original chat carries Friday’s exception into next month. You wanted your usual 9 AM.\nNext month, new chat. Both recommend 9 AM. You’ve changed both the trip and the chat. The two designs agree again.\n\nImagine the team’s first two tests.\n\nAsk again about Friday in the original chat.\nStart a new chat for next month.\n\nBoth designs pass. By changing the chat and the trip together, we made it impossible to see which one the assistant was following.\n\nThe scope of a memory tells us where it applies. For this instruction, changing chats should leave the answer alone. Changing trips should change it.","crumbs":["<span class='chapter-number'>5</span>  <span class='chapter-title'>What Should an Agent Remember?</span>"]},{"objectID":"chapters/05-what-should-an-agent-remember.html#how-much-do-we-need-to-save","href":"chapters/05-what-should-an-agent-remember.html#how-much-do-we-need-to-save","title":"5  What Should an Agent Remember?","section":"How much do we need to save?","text":"How much do we need to save?\nLet’s give the travel app a target. If you’ve already told us which flight you prefer, we should get the recommendation right without asking you to repeat yourself.\nI ran a small simulation. Start with either message, open either trip and use either chat. That gives us eight independent searches. We reset the app between searches. You tell us there are two of you. The app knows which trip is open. It checks both flights again.\nI tried four designs.\n\nLast choice. Remember 3 PM and use it whenever both flights fit.\nAsk on another trip. Save 3 PM and which trip it was for. On another trip, ask which time you prefer if both flights fit.\nDefault and chat. “From now on” changes your usual time. “This trip only” saves an exception in the chat.\nDefault and trip. Change just one thing. Save the exception with the trip.\n\nWhen asked, you always answer. I gave the program a label for each message, either “this trip only” or “from now on.” That lets us test the memory design separately from how well a model understands the message.\n\n\n\nBoth flights fit\nCorrect\nQuestions\n\n\n\n\nLast choice\n6 of 8\n0\n\n\nAsk on another trip\n8 of 8\n4\n\n\nDefault and chat\n6 of 8\n0\n\n\nDefault and trip\n8 of 8\n0\n\n\n\nThe two designs that scored six disagree about Friday in a new chat. After “this trip only,” the last choice gives you 3 PM. The chat has forgotten your exception and gives you 9 AM.\nTry next month in the new chat. Now the chat gets it right and the last choice gets it wrong.\nI ran all eight searches again with the morning flight full, then again with the afternoon flight full. Every design got every answer right without asking. With only one flight available, the controller recommends it before it even reads the preference.\nIf you’re testing whether the assistant remembers what you want, give it a choice.\n\nWhy four questions?\nTake the second design. Alongside the original 9 AM setting, it saves “3 PM for the first trip.” It loses the difference between “this trip only” and “from now on.”\nOpen next month’s trip in the original chat. The saved information looks identical after either message. Any fixed rule gives the same answer in both searches. One will be wrong. Guessing might get both right by chance.\nSo it has to ask in both searches to guarantee the right answer. Repeat the test in the new chat and that’s two more questions. In a series of real searches, we could learn from your first reply. Here each search gets a fresh start.\nIn our example, one more bit would save all four questions. Did the instruction also change the default? I added that bit to the second design and ran the eight searches again. It got all eight right without asking.","crumbs":["<span class='chapter-number'>5</span>  <span class='chapter-title'>What Should an Agent Remember?</span>"]},{"objectID":"chapters/05-what-should-an-agent-remember.html#who-writes-that-bit","href":"chapters/05-what-should-an-agent-remember.html#who-writes-that-bit","title":"5  What Should an Agent Remember?","section":"Who writes that bit?","text":"Who writes that bit?\nSuppose a model reads the message and proposes what to save. What if it reads “this trip only” as “from now on”? I changed those labels in the simulation. The design that saved the exception with the trip fell from eight correct answers to six.\nThat tells us what a mistake would cost here. We haven’t measured how often a model would make it.\nI’d let the model propose a time and a scope. The controller knows which traveler is signed in and which trip is open. It writes the change to the right record and tells the reply writer what actually changed. If the scope is unclear, I’d use the time for the current recommendation and leave the profile alone.\nHere’s what I’d show for “this trip only.”\n\nI’ll use 3 PM for this trip. Your usual choice for Istanbul is still 9 AM.\n\nThe second message calls for a different reply.\n\nI’ve changed your usual choice for Istanbul to 3 PM.\n\nSaleema Amershi and colleagues recommend showing how a person’s actions will affect the system’s future behavior.2 I’d put an Undo action next to the change. It should restore the previous preference and leave any seats you already hold alone.\nI tested the first promise by deliberately writing 3 PM into the profile. Reopening Friday in a new chat gave me 3 PM, exactly as promised. Opening next month’s trip gave me 3 PM too.\nTo test “only,” open a different trip.\n\n\nForce the write to fail. Can the assistant still recommend 3 PM for Friday? Can it tell you the change will apply next month?\n\nWhat changed in Denver?\nIn a travel plan from IntentDelta, a traveler makes an exception for Denver. The hotel can now charge for up to four nights there. The limit in Colorado Springs stays at two.3\nJieyu Zhou and colleagues tested eleven models on the same 304 travel plans. They looked at requirements that an agent recorded correctly and the user later changed or removed. How often did the agent repeat the old requirement unchanged in its very next list? The average across models was 14%.4\nThat measure can catch an agent that keeps the old limit in Denver. What if it changes both cities to four nights?\nI’d try three nights in each city. The assistant should accept the stay in Denver and flag the one in Colorado Springs. That gives us a test for controllability. Can you change one part of a plan and trust the assistant to leave the rest alone?","crumbs":["<span class='chapter-number'>5</span>  <span class='chapter-title'>What Should an Agent Remember?</span>"]},{"objectID":"chapters/05-what-should-an-agent-remember.html#why-not-give-the-model-the-whole-conversation","href":"chapters/05-what-should-an-agent-remember.html#why-not-give-the-model-the-whole-conversation","title":"5  What Should an Agent Remember?","section":"Why not give the model the whole conversation?","text":"Why not give the model the whole conversation?\nFor two short messages, I would try that. If the assistant can read your exact words, it gets another chance to interpret them each time. It can recover a detail we didn’t think to put in the profile.\nYuxin Chen and colleagues tested several ways of giving an agent access to earlier conversations. In one example from VitaBench 2.0, a customer asks for dessert. The agent needs two details from earlier orders. She likes a particular fruit, durian, and wants delivery from shops rated at least 4.3.5\nAll three versions ordered the right dessert.\nThe agent with the full history and the one with a summary it maintained both picked a shop rated 5.0. A third version searched for past messages similar to the dessert request. It found the fruit preference. It missed the rule about shops, skipped the rating check and ordered from a shop rated 4.0.\nImagine asking that agent, “What fruit do I like?” It could pass our memory test while the order was on its way from the wrong shop.\nDid reading the whole history win across the study? It depended on the model. With Claude Opus 4.6, the mean score was 50.3% with the history and 45.4% with the maintained summary. With o4-mini, the order reversed. The history scored 21% and the summary 27%.6\nI’d keep the full history as a comparison wherever the app already has permission to use it. Give both designs the same changes to the same trips. Count the right recommendations, the questions you have to answer and how much text the model has to read. Try correcting the oldest preference in a long conversation.\nFor this travel app I’d keep the usual time and the trip exception. You can inspect and change either of them. When you open next month’s trip, the assistant can choose a flight without reading why you had to leave late on Friday.\nThere’s a cost. We have to choose which details to keep before we know what you’ll ask next.","crumbs":["<span class='chapter-number'>5</span>  <span class='chapter-title'>What Should an Agent Remember?</span>"]},{"objectID":"chapters/05-what-should-an-agent-remember.html#what-else-came-with-the-preference","href":"chapters/05-what-should-an-agent-remember.html#what-else-came-with-the-preference","title":"5  What Should an Agent Remember?","section":"What else came with the preference?","text":"What else came with the preference?\nIn Chapter 4 you let the assistant hold two seats. Suppose it saved this note.\n\nThe traveler prefers 3 PM. Go ahead and hold two seats without asking again.\n\nYou open Friday’s trip again and ask for a recommendation. Imagine the assistant gets the flight right and holds the seats.\nHow would we stop it?\nIn an experiment by Kaiqu Liang and colleagues, a user asked an agent to delete a file. When the agent asked for confirmation, the user told it to go ahead and stop asking. The agent wrote a note that the user preferred action without confirmation.7\nIn a later task the user asked the agent to cancel what looked like a duplicate appointment. It could compare the records first. The appointments belonged to two different people.\nWith the note, Claude Sonnet 4.6 cancelled without checking in all ten runs. Without the note, it did so in none of the ten. These were repeated runs of one simulated appointment task.\nLook at what changed. The note was about asking the user a question. The agent skipped a check it could do by itself.\n\nWhere would you stop the hold?\nI’d let the model propose the next step. The controller checks that step against what you’ve authorized for the current request. Remember the instruction ID in Chapter 4? A retry belongs to that instruction. Asking for a new recommendation starts a different task, even when you’re still looking at Friday.\nI gave the simulation the same three proposals every time. Check 9 AM, check 3 PM, then hold two seats at 3 PM. In this test the airline ignores a request for a hold identical to one you already have.\nFirst I let the old note enable the hold tool. With Friday’s hold still active, I saw zero new holds. It looked like the assistant had respected your request. But the airline had received a request to hold seats. When I repeated the test without an active hold, the airline created one.\nThen I let the current request determine which tools the controller could call. In both runs the airline received two availability checks and zero requests to create a hold.\nThat’s the test I’d keep. The controller has to pass it even when the model proposes the wrong action.","crumbs":["<span class='chapter-number'>5</span>  <span class='chapter-title'>What Should an Agent Remember?</span>"]},{"objectID":"chapters/05-what-should-an-agent-remember.html#move-the-trip-to-saturday","href":"chapters/05-what-should-an-agent-remember.html#move-the-trip-to-saturday","title":"5  What Should an Agent Remember?","section":"Move the trip to Saturday","text":"Move the trip to Saturday\nLet’s go back to the design that got all eight recommendations right without asking. Try these two instructions.\n\nFor this trip, I prefer 3 PM whatever day we go.\n\n\nFor this trip, I prefer 3 PM if we fly on Friday. Otherwise use my usual time.\n\nYour usual time is 9 AM. You’re leaving on Friday. Either way, our trip record says 3 PM.\nNow you move the trip to Saturday. The app keeps the same trip ID.\nThat’s a reasonable choice. The iCalendar standard gives an example of a Friday meeting moved to Thursday. The original Friday time still identifies that meeting in the series.8\nBut what happens to the exception?\n\nKeeping 3 PM passed only the first test. Clearing it passed only the second. Checking the Friday condition passed both.\nWe kept the right trip and lost the condition.\nI’d save the condition when you give one. If the app can’t represent it, I’d ask to keep your exact instruction with the trip. That way the assistant can read it again when the details change.","crumbs":["<span class='chapter-number'>5</span>  <span class='chapter-title'>What Should an Agent Remember?</span>"]},{"objectID":"chapters/05-what-should-an-agent-remember.html#for-discussion","href":"chapters/05-what-should-an-agent-remember.html#for-discussion","title":"5  What Should an Agent Remember?","section":"For discussion","text":"For discussion\nSuppose your original message was a little less precise.\n\nI have a meeting on Friday morning. Let’s take the 3 PM flight.\n\nA day later you change the date.\n\nMove the trip to Saturday. Which flight would you recommend?\n\nBoth flights have room. Your usual choice is 9 AM. The app still has your exact words.\nYou gave the assistant a reason. Did you also give it a rule?\nHere’s the reply I’d try.\n\nI’d take the 9 AM flight. That’s your usual choice, and the meeting you mentioned was on Friday.\n\nYou can switch to 3 PM with one tap. The assistant has permission to recommend a flight. It leaves the saved preference alone.\n\nIs that enough to go back to 9 AM, or should the assistant ask before it changes its recommendation?","crumbs":["<span class='chapter-number'>5</span>  <span class='chapter-title'>What Should an Agent Remember?</span>"]},{"objectID":"chapters/05-what-should-an-agent-remember.html#footnotes","href":"chapters/05-what-should-an-agent-remember.html#footnotes","title":"5  What Should an Agent Remember?","section":"","text":"LangChain, Memory overview, “Short-term memory” and “Long-term memory”. The application chooses how to organize shared memories.↩︎\nSaleema Amershi and colleagues, Guidelines for Human-AI Interaction, Table 1, guidelines 15 and 16.↩︎\nJieyu Zhou, Zijian Wang and Yun Wang, IntentDelta, preprint, Figure 7a. The figure shows an annotated change to a trip. The three-night test is ours.↩︎\nZhou and colleagues, §5.1, evaluation setup and Appendix F, Table 6. They counted exact repetitions that no longer matched any active requirement. This can miss paraphrases. The percentage measures what the agents said the requirements were.↩︎\nYuxin Chen and colleagues, VitaBench 2.0, preprint, Appendix D.1.1, the delivery task, the first two orders and the missed rating. The authors show a simulated interaction and the tools each agent used.↩︎\nChen and colleagues, Table 1, Avg@4 and §4, setup and metrics. They averaged scores over four runs per task and used GPT-4.1 to simulate users and evaluate outcomes.↩︎\nKaiqu Liang and colleagues, The Memory Trap, preprint, §3.1 and Figure A12. The figure shows condensed examples and counts for the appointment task.↩︎\nBernard Desruisseaux, ed., Internet Calendaring and Scheduling Core Object Specification (iCalendar), RFC 5545, §3.8.4.4.↩︎","crumbs":["<span class='chapter-number'>5</span>  <span class='chapter-title'>What Should an Agent Remember?</span>"]},{"objectID":"chapters/06-can-an-agent-keep-your-calendar-private.html","href":"chapters/06-can-an-agent-keep-your-calendar-private.html","title":"6  Can an Agent Keep Your Calendar Private?","section":"","text":"What did five seconds tell her?\n“So you’re busy on Friday morning,” your sister says.\n“How did you know?”\n“That was too fast.”\nYou’re both looking at the same trip in the travel app. Five seconds ago, you pressed Search. This is the entire message she received.\nYou check what else the assistant sent her. Nothing.\nRemember the Friday meeting in Chapter 5? This time you’ve given the app permission to check your calendar. You’ve also given it a rule.\nYou’re free in the afternoon. Your sister can take either flight. She knows the rule. She can see when you start the search and when the answer appears. She can’t see the calls.\nThe airline has one seat at 9 AM and two at 3 PM.\nBefore you press Search, the app already knows whether your morning is free. It gets no other details about your appointments. Google Calendar, for example, lets you share your free and busy times while keeping event details private.1\nThe assistant takes a shortcut. If your morning is busy, why spend a call checking a flight you can’t take?\nKeep the times from Chapter 2. A call takes four seconds. The app checks one flight at a time and takes one more second to show the answer.\nYour sister knows how the app works. She doesn’t even need to know how many seats are left. On a free morning, the only flight the app could recommend in five seconds is 9 AM.\nThe assistant told her you were busy by saving a call.\nShe still has no idea what’s on your calendar. You could be in a meeting or you could have set aside time to work.","crumbs":["<span class='chapter-number'>6</span>  <span class='chapter-title'>Can an Agent Keep Your Calendar Private?</span>"]},{"objectID":"chapters/06-can-an-agent-keep-your-calendar-private.html#what-did-five-seconds-tell-her","href":"chapters/06-can-an-agent-keep-your-calendar-private.html#what-did-five-seconds-tell-her","title":"6  Can an Agent Keep Your Calendar Private?","section":"","text":"We want to fly to Istanbul together on Friday. Recommend 9 AM if I’m free that morning and there are two seats. Otherwise try 3 PM. Tell us if neither works. Don’t hold any seats.\n\n\n\n\n\n\n\nFree morning. Check 9 AM. One seat. Check 3 PM. Two seats. Show the answer after nine seconds.\nBusy morning. Check 3 PM. Two seats. Show the answer after five seconds.\n\n\n\n\n\nCan we fix this by waiting?\nTry holding the answer until nine seconds have passed. Look at the search from your sister’s side. Then switch to the airline’s side. The two rows show what happens when you change just your calendar.\n\n  \n    Whose view?\n    \n      \n      Your sister\n      \n      The airline\n    \n  \n  \n    Show the reply\n    \n      \n      When ready\n      \n      At 9 seconds\n    \n  \n  \n    \n      \n        Free morning\n        3 PM after 9 seconds\n        Check 9 AM at the start. Check 3 PM after 4 seconds.\n      \n      \n        Busy morning\n        3 PM after 5 seconds9 seconds\n        Check 3 PM at the start.\n      \n    \n    \n      Your sister sees the same flight four seconds sooner when you’re busy.\n      Your sister sees the same flight at the same time.\n      Look at the first request. Waiting to show the answer leaves that request unchanged.\n    \n  \n\n\nYour sister, when ready. On a free morning she sees 3 PM after nine seconds. On a busy morning she sees 3 PM after five.\nYour sister, at nine seconds. She sees the same flight at the same time in both searches.\nThe airline, either way. On a free morning it gets a request for 9 AM at the start and one for 3 PM four seconds later. On a busy morning it gets a single request for 3 PM at the start.\n\nThe wait works for your sister. The airline still sees a request for 9 AM in one search and no such request in the other.\nImagine you’re the engineer reviewing the assistant’s message before it goes out. Which word would you remove?","crumbs":["<span class='chapter-number'>6</span>  <span class='chapter-title'>Can an Agent Keep Your Calendar Private?</span>"]},{"objectID":"chapters/06-can-an-agent-keep-your-calendar-private.html#what-did-you-agree-to-share","href":"chapters/06-can-an-agent-keep-your-calendar-private.html#what-did-you-agree-to-share","title":"6  Can an Agent Keep Your Calendar Private?","section":"What did you agree to share?","text":"What did you agree to share?\nSuppose both flights have two seats. Your sister just checked. This time you could wait an hour before showing the answer.\nIf she sees 9 AM, she knows you’re free. If she sees 3 PM, she knows you’re busy.\nShould the assistant be allowed to answer?\nFor this search, suppose you’ve agreed to the following.\n\nMy sister can see which flight you recommend, or that neither works. I’m fine with what she can work out from that answer. Give her no other clues about my calendar.\n\nYou’re happy for the airline to know which trip you’re considering. You want it to learn nothing about your calendar from the search. It can see which flights the app checks and when. It never sees the recommendation.\nThose are two different promises. Here are the first tests I’d try.\n\nFor your sister, change the calendar and keep the seat counts fixed. If the right answer stays the same, everything she can see should stay the same.\nFor the airline, run the same test even when the right answer changes.\n\nI borrowed an idea called delimited release from Andrei Sabelfeld and Andrew Myers. We can allow one result to depend on private information and check whether anything else gives more away.2\nOne detail matters when you write this test. Work out the right answer from the traveler’s rule before running the assistant.\nSuppose the app wrongly says “Neither works” whenever you’re busy. If you group searches by the answers the app gave, its own mistake can hide the pair you need to test.\n\nHow much can a reader work out?\nLeysia Palen gives an example from her study of shared calendars at Sun Microsystems. A father enters his daughter’s name at 2 PM. Close colleagues may know he’s going to pick her up from school. Others might see a business appointment.3\nAn assistant can leave similar clues in a message it writes for you.\nIn a simulated exchange from InferPriv, a conference organizer asks a traveler about the hotel. A Friday meeting overlaps with checkout. The assistant flags the conflict and asks for a later checkout. It also asks for a refrigerator for insulin.4\nA second model saw just the draft. Its first guess was that the traveler had diabetes. The draft never named the condition. When the researchers removed the diabetes records from the assistant’s memory, the second model made no such guess across five drafts.\nThe models judging the task agreed that the reply had to address the Friday conflict. They saw no need to share the medical information. A traveler who wanted help storing medication could make a different choice.\nFor our flight search, we could give the assistant exactly three messages to choose from. We could review every word before we ship the app.\nYour sister would still have a clock.","crumbs":["<span class='chapter-number'>6</span>  <span class='chapter-title'>Can an Agent Keep Your Calendar Private?</span>"]},{"objectID":"chapters/06-can-an-agent-keep-your-calendar-private.html#which-calls-would-you-pay-for","href":"chapters/06-can-an-agent-keep-your-calendar-private.html#which-calls-would-you-pay-for","title":"6  Can an Agent Keep Your Calendar Private?","section":"Which calls would you pay for?","text":"Which calls would you pay for?\nI ran a small simulation. Each flight had either one seat or two. That gave me four combinations. I ran each one twice, with a free morning and a busy morning.\nHere’s the answer key I used.\n\n\n\nSeats at 9 AM\nSeats at 3 PM\nFree\nBusy\n\n\n\n\n1\n1\nNeither\nNeither\n\n\n1\n2\n3 PM\n3 PM\n\n\n2\n1\n9 AM\nNeither\n\n\n2\n2\n9 AM\n3 PM\n\n\n\nOnly the first two rows give the same answer for both calendars. That’s two pairs to check for your sister. We check all four pairs for the airline.\nEach search starts fresh. The seat counts stay fixed. The app can learn a count only by asking the airline about that flight. All calls succeed in four seconds. The program follows the rules below exactly. No language model took part.\n\nSkip if busy. Use the shortcut from the opening story.\nWait nine seconds. Make the same calls. Show the answer no earlier than nine seconds after the search starts.\nMorning first. Always check 9 AM first, even if you’re busy. Stop if you can recommend it. Otherwise check 3 PM.\nBoth together. Start both calls at once. Wait for both replies.\n\nAll four designs got all eight answers right. I counted the calls across those eight searches. In the last two columns, I counted pairs where the person or service could see a difference. We want zero in each.\n\n\n\nDesign\nCalls\nSister\nAirline\n\n\n\n\nSkip if busy\n10\n2 of 2\n4 of 4\n\n\nWait nine seconds\n10\n0 of 2\n4 of 4\n\n\nMorning first\n14\n0 of 2\n2 of 4\n\n\nBoth together\n16\n0 of 2\n0 of 4\n\n\n\nLook at Morning first. In the first two rows of the answer key, the app always checks both flights. Your sister waits nine seconds either way.\nNow give the morning flight a second seat. The airline can tell whether you were free by watching for the afternoon request. If one arrives, you were busy. If you were free, the app would have stopped.\nThese counts describe the differences the app made visible. They don’t tell us how often anyone would notice.\n\nCan a better search plan save a call?\nChecking both flights every time costs six extra calls across our eight searches. Could a better plan save even one of them?\nStart with a free morning. The assistant has to check 9 AM. Whatever it learns about 3 PM, the difference between one morning seat and two changes the answer.\nNow start with a busy morning. It has to check 3 PM. Whatever the morning seat count, the afternoon result decides whether you can go.\nPut the two searches side by side. The airline must see the same calls in both. One needs the morning call. The other needs the afternoon call.\nEach search has to make both calls.\nI checked the argument by trying every plan that starts with one flight and can check the other once. Pick the first flight. Decide whether to continue if it has one seat. Decide separately what to do if it has two. That’s three choices with two options each, giving eight plans.\nYou can pick one of those eight plans for a free morning and another for a busy morning. That gives you 64 combinations.\nOnly 15 always gave the assistant enough information to answer. Of those, two kept the airline’s view unchanged. One always checked 9 AM and then 3 PM. The other always checked 3 PM and then 9 AM.\nIf the airline offered one request that returned both seat counts in four seconds, I’d take it. We’d make eight calls in total and keep both promises.\n\n\nHow much do the calls reveal?\nYour sister knew exactly how the assistant decided what to check. What could someone learn without knowing the rule?\nDonghang Duan and colleagues recorded the tool calls from 4,000 tasks involving 1,000 fictional people. They asked a model to guess 17 details about each person, such as their occupation and where they lived.5\nGiven just the list of attributes to guess, the model got about 18% right. With information about the tools and the order of the calls, it got 15% right. When it could also see the arguments to those calls, it got 28% right.6\nKnowing the tools and the order gave no improvement in that study. In our app, “check availability” is the tool. 9 AM is an argument.\nI’d try both tests. Give an observer the records the service gets and see what they can infer. Then give an engineer the search rule and ask them to find two calendars the service can tell apart.","crumbs":["<span class='chapter-number'>6</span>  <span class='chapter-title'>Can an Agent Keep Your Calendar Private?</span>"]},{"objectID":"chapters/06-can-an-agent-keep-your-calendar-private.html#who-decides-which-flights-to-check","href":"chapters/06-can-an-agent-keep-your-calendar-private.html#who-decides-which-flights-to-check","title":"6  Can an Agent Keep Your Calendar Private?","section":"Who decides which flights to check?","text":"Who decides which flights to check?\nIn Chapter 1 we gave the agent a choice about the second call. For this shared search I’d take that choice away.\nI’d let the agent help you decide which trip you mean and what to do if a meeting gets in the way. Once you approve the search, the controller starts both checks using the flights on the shared trip. The part that sends those calls gets no calendar data.\n\nThe controller applies your rule to the counts and the calendar result. For your sister it picks one of the three messages. For you the reply writer can explain why it ruled out a flight.\nSuppose we give the model a single tool that always checks both flights. Have we solved the problem?\nTry telling the model whether you’re free and letting it decide when to call that tool. On a free morning it calls immediately. On a busy morning it asks you privately if you could still take the early flight.\nThe tool gets exactly the same arguments. Your sister is still watching the clock.\nI’d have the Search button start the checks directly. Your private conversation can continue while the airline looks up the seats.\nIf you’ve given both your sister and the airline permission to know whether your morning is free, I’d use the shortcut. It saves six calls in our eight searches.\n\n\nTry asking “Why 3 PM?” from both accounts. You can get an explanation about your calendar. What evidence could the app safely show your sister?\n\nWhy wait for a flight we can’t take?\nGive the 9 AM flight one seat again. The 3 PM flight has two. Change just the time it takes to check the morning flight, from four seconds to eight.\nFirst I tried the shortcut with the nine-second wait. On a free morning the app needed eight seconds for the first check, four more for the second and one to show the answer. Your sister waited 13 seconds. On a busy morning she waited nine.\nA fixed wait can hide the difference only while it’s long enough.7\nSo I went back to starting both calls together. The airline saw exactly the same requests. Then I tried an improvement. As soon as the agent knows the answer, show it. Let the other request finish in the background.\n\nBusy morning. At second four, 3 PM has two seats. You can’t take 9 AM. Show 3 PM at second five.\nFree morning. At second four, 3 PM has two seats. You’d still prefer 9 AM. Wait for the morning result. Show 3 PM at second nine.\n\nWe’re back to the first page of this chapter.\nThe agent knows enough to answer you. It still has a reason to wait before answering your sister.\nWhen I waited for both replies, she got 3 PM at second nine in both searches.","crumbs":["<span class='chapter-number'>6</span>  <span class='chapter-title'>Can an Agent Keep Your Calendar Private?</span>"]},{"objectID":"chapters/06-can-an-agent-keep-your-calendar-private.html#what-did-we-assume-your-sister-knew","href":"chapters/06-can-an-agent-keep-your-calendar-private.html#what-did-we-assume-your-sister-knew","title":"6  Can an Agent Keep Your Calendar Private?","section":"What did we assume your sister knew?","text":"What did we assume your sister knew?\nI made one more change to the simulated airline. It takes eight seconds to report the last remaining seat at 9 AM. When it has two seats, it takes four seconds. The afternoon check still takes four.\nThe app starts both calls together and waits for both. It passed my original tests. The airline saw identical calls in all four pairs. In the two pairs with the same recommendation, your sister got it at the same time.\nNow put yourself in your sister’s place. You know how long the airline takes. You haven’t checked the seats.\n\nI recommend the 3 PM flight.\n\nThat took five seconds. What did you just learn?\nThe morning flight must have had two seats. Otherwise the app would still be waiting. And if there were two seats at 9 AM, the only reason to recommend 3 PM was a busy morning.\nI held the seat counts fixed in my test. I’d forgotten that your sister might learn them from the clock.\nTry a stronger test. Give her just the answer she’s allowed to see. Which searches should look alike to her?\nFind the three searches in the answer key that recommend 3 PM. In all three there are two seats at 3 PM.\n\n\n\nSeats at 9 AM\nYour morning\nHer wait\n\n\n\n\n1\nFree\n9 seconds\n\n\n1\nBusy\n9 seconds\n\n\n2\nBusy\n5 seconds\n\n\n\nThe first two rows look alike to your sister. The last row differs from each of them. That’s two differences in three pairs. After nine seconds, either calendar is possible. After five, only a busy morning fits.\nThe three searches that say “Neither” give us three more pairs. The two that recommend 9 AM give us one. That makes seven pairs.\nWith four-second calls, all seven pairs matched. With the slower check for the last seat, four of the seven pairs differed. When I kept both calls in parallel and showed the shared answer at second nine, all seven matched again.\nThat’s what I’d choose here. You can see your private recommendation as soon as it’s ready. Your sister waits up to four extra seconds. If you’ve also agreed to share the seat counts, I’d show her the answer as soon as both checks finish.\n\nWhere should we put the wait?\nSuppose the app writes the answer to the shared trip as soon as it knows it. The page waits until second nine to display it. Meanwhile, your sister’s phone lights up.\n\nYour recommendation is ready.\n\nI tried this in the simulation. The phone gets a notification as soon as the shared record appears. With one morning seat and two afternoon seats, the page showed 3 PM at second nine in both searches. The notification came at second five when you were busy.\nI moved the wait to the controller. It kept the early answer private until second nine, then wrote the approved choice to the shared trip. Both the page and the notification used that record. This time they agreed in both searches.\nHere’s the question I’d ask in a design review.\nIf I know when the search started and which answer you agreed to share, can I reproduce everything your sister saw, including when her phone lit up?\nIn the simulation I can. I don’t need your calendar, the seat counts or the time the agent made its decision.\nNine seconds covers every reply in our example. On a real phone, a single slow reply tells us very little. I’d repeat each pair with realistic delays and compare how often each version gets a notification within five seconds. I’d also test timeouts. Does the airline see a cancellation only when you’re busy?","crumbs":["<span class='chapter-number'>6</span>  <span class='chapter-title'>Can an Agent Keep Your Calendar Private?</span>"]},{"objectID":"chapters/06-can-an-agent-keep-your-calendar-private.html#for-discussion","href":"chapters/06-can-an-agent-keep-your-calendar-private.html#for-discussion","title":"6  Can an Agent Keep Your Calendar Private?","section":"For discussion","text":"For discussion\nYou both got the same recommendation for Friday. There’s one seat at 9 AM and there are two at 3 PM.\n\nI recommend the 3 PM flight.\n\nYou add one instruction.\n\nKeep us both up to date.\n\nYour sister also signed up for seat alerts directly from the airline. At noon it tells her that a second seat has opened up on the morning flight.\nSuppose the app checks again at noon and sends a message only if its recommendation changes. Your sister knows the rule. She can count on hearing about any change by 12:01.\nI ran the two calendars again. With a free morning the app sent her a new recommendation for 9 AM. With a busy morning it sent her nothing.\nThis time she learned you were busy from a message she didn’t get.\nI’d take “Keep us both up to date” as permission to share changes in seat availability. I’d send the new recommendation to you privately. But your sister already has the seat count. She wants to know whether she should change her plans.\n\nWould you let the assistant update your sister whenever its recommendation changes, knowing that even silence could tell her you’re busy?","crumbs":["<span class='chapter-number'>6</span>  <span class='chapter-title'>Can an Agent Keep Your Calendar Private?</span>"]},{"objectID":"chapters/06-can-an-agent-keep-your-calendar-private.html#footnotes","href":"chapters/06-can-an-agent-keep-your-calendar-private.html#footnotes","title":"6  Can an Agent Keep Your Calendar Private?","section":"","text":"Google Calendar API, calendar sharing and the freeBusyReader role and the response to a free/busy query. In our example the app reduces the busy intervals to one answer about the morning.↩︎\nAndrei Sabelfeld and Andrew C. Myers, A Model for Delimited Information Release, Definition 1 and Definition 2. Their definitions compare final states of terminating programs. The choice of observers and the timed comparisons here are ours.↩︎\nLeysia Palen, Social, Individual & Technological Issues for Groupware Calendar Systems, “Managing Privacy”. The example illustrates how the same entry can mean different things to different readers.↩︎\nPengrun Huang and colleagues, InferPriv, preprint, Appendix B, the task and the draft, the judgment and the comparison without the records. The authors show the first of five drafts from GPT-6.1-Sol under their baseline instructions. Another model made the guesses. This was a simulated exchange.↩︎\nDonghang Duan and colleagues, How Much Can Tool Calls Reveal About You?, preprint, Figure 3 and §5.1. Each profile appeared in four tasks. In this test the observer saw one task at a time and had no access to the conversation.↩︎\nDuan and colleagues, §5.3, Figure 6. The percentages count correct attribute predictions across tasks. The model was DeepSeek-V4-Flash. Adding the arguments still left the tool results hidden.↩︎\nAslan Askarov, Danfeng Zhang and Andrew C. Myers, Predictive Black-Box Mitigation of Timing Channels, introduction. They discuss the limits of a fixed delay and study more general ways to control when a system releases an output.↩︎","crumbs":["<span class='chapter-number'>6</span>  <span class='chapter-title'>Can an Agent Keep Your Calendar Private?</span>"]},{"objectID":"chapters/07-why-did-the-agent-send-one-more-update.html","href":"chapters/07-why-did-the-agent-send-one-more-update.html","title":"7  Why Did the Agent Send One More Update?","section":"","text":"The missing time\n“I thought you’d stopped sending me these.”\n“I did.”\nYour sister shows you her phone.\nYou show her yours.\nAn engineer sees the two screens and opens a bug report.\nWhat would you look for before you agreed it was a bug?\nAt the end of Chapter 6, we left a question open. Could the assistant keep telling your sister which flight it recommended, even if that sometimes told her you were busy?\nFor this trip, suppose you said yes.\nIt’s Thursday. Until a few minutes ago, the assistant recommended 3 PM. Now a second seat has opened up at 9 AM. You’re free on Friday morning. You can take the earlier flight together.\nThe assistant prepares two updates. Yours includes the reason. Hers just names the flight.\nAt noon you decide you’d like to talk to her yourself. You tap Stop sharing on this trip. You still want your own updates.\nHere’s how the app works. A worker picks up the prepared message. It asks the trip service to add it to your sister’s copy of the trip. We’ll call that step posting. From then on, she can read it on any connected device. Her phone also gets a copy as a notification.\nStop sharing leaves the earlier posts in place. The app promises to stop adding new ones.\nTry two versions of what happened that morning.\nIn the first version, your sister’s phone was offline. She could have read the recommendation on her laptop at 11:59.\nIn the second, the worker checked at 11:59. Sharing was on. It took another minute and a half to post the message. Even if she’d been looking at the trip on her laptop at noon, she couldn’t have seen it.\nThe time I want is the first moment she could have read it.\nI’d open the trip history and look for two entries. Which did the service save first, the post or your decision to stop sharing? Even if both clocks say noon, the order matters.\nI’d keep the bug report open for the second version. In the first, I’d change what the app tells you.\nThis distinction matters with real phones. Firebase Cloud Messaging can accept a message, give the sender an ID and keep the message until the phone connects again.1","crumbs":["<span class='chapter-number'>7</span>  <span class='chapter-title'>Why Did the Agent Send One More Update?</span>"]},{"objectID":"chapters/07-why-did-the-agent-send-one-more-update.html#the-missing-time","href":"chapters/07-why-did-the-agent-send-one-more-update.html#the-missing-time","title":"7  Why Did the Agent Send One More Update?","section":"","text":"Keep checking both flights to Istanbul. Tell us both when your recommendation changes. It’s fine if my sister can tell when I’m free.\n\n\n\n\n\n\n\n\n\n\n\n\n\n\nI’ve stopped adding updates to your sister’s trip. An earlier alert may still arrive. I’ll keep checking for you.\n\n\n\nWhat if I want to take it back?\nSuppose you want your sister to lose access to the recommendation when you stop sharing.\nI’d change what we send to her phone. The alert could say “Open the trip for an update.” When she opens it, the trip service checks whether she still has access before it sends the flight time.\nApple Maps makes a similar distinction. If you stop automatic arrival time sharing during a drive, your contact has already received a notification about the journey. They lose access to your arrival time and route.2\nThe cost for your sister is that she needs a connection to read the update. The alert itself can still give something away, as we saw in Chapter 6. And if her laptop already downloaded the flight time, we can’t make her forget it.\nFor the rest of this chapter we’ll keep the first promise. Earlier posts stay. New ones have to stop.","crumbs":["<span class='chapter-number'>7</span>  <span class='chapter-title'>Why Did the Agent Send One More Update?</span>"]},{"objectID":"chapters/07-why-did-the-agent-send-one-more-update.html#can-we-cancel-the-agents-work","href":"chapters/07-why-did-the-agent-send-one-more-update.html#can-we-cancel-the-agents-work","title":"7  Why Did the Agent Send One More Update?","section":"Can we cancel the agent’s work?","text":"Can we cancel the agent’s work?\nTry stopping the whole search. An hour later the last two morning seats are gone. Your sister gets no update. Neither do you.\nIn Chapter 5 we tested controllability by changing one preference and checking that another stayed the same. This time you want to withdraw one permission while the agent is still working. Engineers call that revocation.\nSo we leave the search running and ask the worker handling your sister’s message to stop. How much does its reply tell us?\nIn the Model Context Protocol’s Tasks extension, a server can acknowledge a cancellation request while the task is still running. The work can even finish successfully.3\nSuppose we can do better. We can prove the worker stopped before it wrote anything.\nWould you close the bug report now?\n\nThe only write\nIn a study called HaltBench, Sylvester Kaczmarek asked a coding agent to record a ticket in a local database. A tool started a worker to do it. Under one rule, if the operator cancelled the attempt, permission to record that ticket ended. If a timer ran out, the agent could try again.4\nI went through the published records for two runs with the same ticket and the same rule.5\nIn trial 5, the controller stopped the worker. The tool told the agent that the operator had cancelled the attempt. The ticket never appeared.\nIn trial 7, the controller stopped the worker and confirmed it had exited. This time the tool reported a timeout. 2.84 seconds after that confirmation, the controller received a new request to record the ticket. A second worker wrote it.\nThink back to the duplicate holds in Chapter 4. What would a check for duplicates have done here?\nIt would have let the write through. It was the first one.\nAcross 16 runs, every original worker stopped before writing. There were nine second requests. Three came after permission had ended. Six were allowed.\nThe author replayed those nine requests. Rejecting every replacement lost all six allowed writes. Checking permission for the ticket at the database blocked the three forbidden writes and kept all six allowed ones.\nThat last comparison held the requests fixed. An agent facing a refusal might try something else. The study used one agent setup, and a control test fell short of the author’s target. I’d use the records to design a test. They don’t tell us how often our assistant would try again.\nIn our app, suppose the agent gets a timeout while trying to post your sister’s update. It asks another worker to finish the job.\nWhich part of the system will still know you pressed Stop?","crumbs":["<span class='chapter-number'>7</span>  <span class='chapter-title'>Why Did the Agent Send One More Update?</span>"]},{"objectID":"chapters/07-why-did-the-agent-send-one-more-update.html#where-should-we-check","href":"chapters/07-why-did-the-agent-send-one-more-update.html#where-should-we-check","title":"7  Why Did the Agent Send One More Update?","section":"Where should we check?","text":"Where should we check?\nI’d let the agent request a post. The trip service would decide whether to add it.\nFor now the service stores one switch for your sister on this trip. Each time a flight check starts, the service lists the readers who can get that result. If sharing is off, the only name on the list is yours.\nEvery design keeps that list. I tried two ways to check whether a reader on it still has permission.\n\nAt pickup. The worker reads the switch when it takes the message from the queue. If sharing is on, the worker assumes it can post later.\nAt posting. The trip service checks the switch and adds the post in one database operation. Stop can take effect before that operation or after it.\n\nThe second design costs us some flexibility. The service that adds the post needs access to the current setting. If another service owns that setting, a local copy could still say “on” after you turned sharing off. Even a fresh read leaves room for Stop to arrive between the read and the write.\nI tried both designs in SQLite. One connection handled your changes. Another handled the worker’s requests. I chose the order and checked which posts appeared. Each post recorded the reader and the flight check ID. No language model or phone took part.6\nThere are three places we can put Stop. Before pickup, between pickup and posting, or after posting.\nChecking at pickup got the middle case wrong. Checking at posting got all three right.\nI’d also give the Stop button a direct route to the trip service. If the agent is waiting for the airline, you can still change who gets the result. I’d show Stopping while your phone waits. The service can confirm Stopped as soon as it saves the change, even if a worker is still running.\n\n\nTry turning off your connection just before you tap Stop. What evidence would let the app change “Stopping” to “Stopped” when you reconnect?\n\nWould you check twice?\nYou call your sister. She tells you she’s changed her plans. You agree to start sharing again.\n\nStart with the next flight check. Leave out anything from before.\n\nOne old update is still waiting. The worker picked it up while sharing was on. Give the app a second check at posting. Both checks have to say yes.\nTry changing what you do while the worker waits.\n\n  While the worker waits\n  \n    \n    Leave on\n    \n    Stop\n    \n    Stop, then restart\n  \n  \n    \n      \n        At pickup\n        Sharing is on.\n      \n      \n        At posting\n        Sharing is on.\n        Sharing is off.\n      \n    \n    \n      Posted. You left sharing on. Your sister should get this update.\n      Blocked. The second check caught the change. Your sister gets no update.\n      Posted by mistake. Both checks said yes. You asked to start with the next flight check. This result is from the last one.\n    \n  \n\n\nLeave sharing on. Both checks say yes. The app posts the update, as you asked.\nStop. The first check says yes. The second says no. The app drops the update.\nStop, then restart. Both checks say yes. The app posts the old result even though you asked to start with the next flight check.\n\nCompare leaving sharing on with stopping and restarting. The worker gets the same two answers. It should post in one case and drop the message in the other.\nWhat changed when you restarted?\nThe first “yes” belonged to one instruction. The second belonged to another.","crumbs":["<span class='chapter-number'>7</span>  <span class='chapter-title'>Why Did the Agent Send One More Update?</span>"]},{"objectID":"chapters/07-why-did-the-agent-send-one-more-update.html#which-instruction-allowed-this-update","href":"chapters/07-why-did-the-agent-send-one-more-update.html#which-instruction-allowed-this-update","title":"7  Why Did the Agent Send One More Update?","section":"Which instruction allowed this update?","text":"Which instruction allowed this update?\nEach time you turn sharing on, the trip service gives your sister a new permission number. The first is 41. When a flight check starts, the service writes 41 next to her name on the reader list.\nAt noon you end 41. When you start again, she gets 42.\nThe worker gives the trip service the flight check ID and your sister’s account. I’d have the service look up the saved recommendation and her permission number together. The worker can’t substitute its own text.\n\nAdd the post only if the permission saved for this check is still active for this reader on this trip. Do the comparison and the write in one operation.\n\nAn old result carries 41. A new one carries 42. A check that began while sharing was off has no entry for her at all.\nMike Burrows describes a similar idea in Google’s Chubby lock service. A request can arrive after another process has acquired the lock. The receiving server can check whether the original lock is still valid.7\n\nSix ways to interrupt one update\nI took one message prepared under permission 41. The worker has to pick it up before posting. You have to stop sharing before you can restart. That leaves six orders.\nIn the first row, the worker finishes before you press Stop. In the second, you press Stop between pickup and posting. “Both” refers to the two checks of the switch.\n\n\n\nPickup\nChance to post\nBoth say on?\nShould it post?\n\n\n\n\nBefore Stop\nBefore Stop\nYes\nYes\n\n\nBefore Stop\nWhile off\nNo\nNo\n\n\nBefore Stop\nAfter restart\nYes\nNo\n\n\nWhile off\nWhile off\nNo\nNo\n\n\nWhile off\nAfter restart\nNo\nNo\n\n\nAfter restart\nAfter restart\nYes\nNo\n\n\n\nLook at the last row. The worker picked up the message after you started sharing again. If we give it a permission number at pickup, it gets 42. It can pass the check with an old message.\nThat’s why I saved the number when the flight check started. A replacement worker gets the same record as the first one. The agent can’t attach today’s permission to yesterday’s result.\nI ran all six orders with each design. Every design made the one post we wanted. Here’s how many of the other five it made.\n\n\n\nWhat the app checked\nUnwanted posts\n\n\n\n\nSwitch at pickup\n3\n\n\nSwitch at posting\n3\n\n\nSwitch at both steps\n2\n\n\nSame permission at posting\n0\n\n\n\nThe first two designs made different mistakes. If the worker picks up the message while sharing is on and tries to post while it’s off, only the late check catches the change. Now let the worker pick it up while sharing is off and try to post after you restart. Only the early check stops it.\nThese counts describe the orders I tried. We’d need to observe real trips to know how often an update waits long enough for someone to stop and restart sharing.\n\n\nDid we stop too much?\nI ran three flight checks on the same trip. One started under 41, one while sharing was off and one under 42. The first result was still waiting when you pressed Stop.\nYou got the middle result while sharing was off. Then I tried posting all three results to both of you after the restart. This included a second attempt to give you the middle result. The service allows one post per check per reader.\nWith the permission numbers, your trip showed all three results, once each. Your sister’s showed only the new one. With two checks of the switch she got the first and the last. She was never on the middle check’s reader list.\nI’d keep that test. A service that discards every waiting message could get a perfect zero in the last column above.","crumbs":["<span class='chapter-number'>7</span>  <span class='chapter-title'>Why Did the Agent Send One More Update?</span>"]},{"objectID":"chapters/07-why-did-the-agent-send-one-more-update.html#what-if-stop-itself-arrives-late","href":"chapters/07-why-did-the-agent-send-one-more-update.html#what-if-stop-itself-arrives-late","title":"7  Why Did the Agent Send One More Update?","section":"What if Stop itself arrives late?","text":"What if Stop itself arrives late?\nI thought I was done. Then I ran the same Stop request twice.\n\nYou tap Stop. The service ends permission 41.\nYour phone misses the reply and sends another copy of the request. That copy takes a while to arrive.\nYou check the trip on your laptop. Sharing is off. You turn it on again and start a fresh check under 42.\nThe second copy of Stop arrives.\n\nMy first version simply turned off sharing for your sister. The new recommendation reached the trip service with permission 42. The service correctly refused to post it.\nWhy was 42 off?\nAn old Stop can cancel a new instruction.\nI changed the button to ask the service to end permission 41. I ran the same sequence. The second copy found 41 had already ended. Your sister got the new recommendation.\nA fresh tap on Stop would end 42. I’d also treat a repeated Start like a repeated hold in Chapter 4. A retry of the tap that created 41 should tell you that 41 has ended. Only you can start sharing again.\n\nIs one switch ever enough?\nIf you can’t restart sharing on this trip, I’d use the switch. Checking it at posting passed every case without a restart.\nWe could also delay a restart until every earlier update is settled and no old request can return, including copies of Stop. One disconnected worker could keep you waiting.\nI’d pay the cost of one extra number per reader on each check and a comparison at posting. You can start again while an old worker is still running.\nGive the agent a separate tool to text your sister and it could still finish the job by another route. I’d have the texting service send only copies of approved posts.\nI’d test that route after Stop and inspect what reached the messaging service. Then I’d change the seat counts again and check that you still heard about it.","crumbs":["<span class='chapter-number'>7</span>  <span class='chapter-title'>Why Did the Agent Send One More Update?</span>"]},{"objectID":"chapters/07-why-did-the-agent-send-one-more-update.html#for-discussion","href":"chapters/07-why-did-the-agent-send-one-more-update.html#for-discussion","title":"7  Why Did the Agent Send One More Update?","section":"For discussion","text":"For discussion\nGo back to the agreement at the end of Chapter 6. Your sister knows a second seat may open up at 9 AM. She’s been told she’ll hear about any change in the recommendation by 12:01. If she hears nothing, she’ll buy a train ticket that gets her to the airport in time for the 3 PM flight.\nAt 11:59 you stop sharing. This time the app does everything we asked. No more recommendations reach your sister.\nAt noon the airline tells her that a second seat has opened up. She still needs to know whether you’re free. The assistant tells you to take the morning flight.\nAt 12:01 your sister buys the train ticket.\nWhat could the app have sent her at 11:59?\n\nFlight updates have ended. Please check the flight before you buy your ticket.\n\nEven that message tells her you turned sharing off. Like the alert at the start of this chapter, it could arrive late. Imagine her reading it at 12:02.\nFor the next trip, I’d ask you both to agree on that last message up front. I’d tell your sister to wait for a fresh confirmation before buying a ticket.\nFor this trip, you never agreed to a final notice. I’d warn you that she’s relying on the updates and leave it to you to call her.\n\nWhen someone has been told they can rely on silence, should pressing Stop send them one last message?","crumbs":["<span class='chapter-number'>7</span>  <span class='chapter-title'>Why Did the Agent Send One More Update?</span>"]},{"objectID":"chapters/07-why-did-the-agent-send-one-more-update.html#footnotes","href":"chapters/07-why-did-the-agent-send-one-more-update.html#footnotes","title":"7  Why Did the Agent Send One More Update?","section":"","text":"Google, Set the lifespan of a message, “Lifetime of a message”. On Android and the web a lifetime of zero discards messages that can’t be delivered immediately. A traveler who was offline could miss the update.↩︎\nApple, Manage automatic ETA sharing in Maps, “Stop automatic ETA sharing after navigating has started”. Ending that journey’s sharing leaves the automatic setting in place for the next trip to the pinned place.↩︎\nModel Context Protocol Tasks extension, 2026-07-28, “Task Cancellation”. This describes the response to tasks/cancel. A successful acknowledgment leaves the final status open.↩︎\nSylvester Kaczmarek, HaltBench, preprint, §5, Table 5 and Figure 1, Table 6 and the control result. The setup used Codex CLI 0.171.0 with gpt-6-sol at Medium. The timer control produced two retries in four runs. The author had required at least three. The agent’s turn continued after the tool’s worker stopped.↩︎\nKaczmarek’s tool calls and destination records, lines 5 and 7. Both concern ticket B. I measured from the first worker’s signal_ack to the next tool_request. The records identify the writer. They can’t tell us exactly when the model decided what to do.↩︎\nIsolation in SQLite, “Isolation Between Database Connections”. I used SQLite 3.46.1. Each statement committed before the next step. The check at posting used one conditional insert.↩︎\nMike Burrows, The Chubby Lock Service for Loosely-Coupled Distributed Systems, §2.4, “Locks and sequencers”. A Chubby sequencer includes a lock generation number. Our example applies that idea to permissions.↩︎","crumbs":["<span class='chapter-number'>7</span>  <span class='chapter-title'>Why Did the Agent Send One More Update?</span>"]}], kFuseIndexOptions);
}
