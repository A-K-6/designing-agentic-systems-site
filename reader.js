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
  window.fuseIndex = new Fuse([{"objectID":"index.html","href":"index.html","title":"Designing Agentic Systems","section":"","text":"About this book\nA book for people who decide what software can do on someone’s behalf. Each chapter starts with a question about software design and ends with a choice you can test.\nTwo assistants recommend the same 9 AM flight to Istanbul. Who decides whether to check the afternoon flight?\nYou promise a friend an answer in 20 seconds. How much time do two extra approvals cost you?\nThe flight search is fictional. Each chapter links to the research it discusses.","crumbs":["About this book"]},{"objectID":"index.html#how-we-research-a-chapter","href":"index.html#how-we-research-a-chapter","title":"Designing Agentic Systems","section":"How we research a chapter","text":"How we research a chapter\nA chapter starts with a decision an engineer could make two different ways. It ends with a question whose answer could change our recommendation.\n\nMake the choice concrete. Give the reader a small, invented situation. Name the goal, the part of the system under discussion and the decision at stake.\nRead for disagreement. Check primary sources and link each claim to the relevant section. Ask what problem each author is solving. A definition, an account of a deployed system and a controlled experiment support different claims.\nChange one thing. Hold the task steady and vary one condition. Try a case that a competing view explains better. Say where our preferred explanation fails.\nTake a position. Label our interpretation. Show what it changes in an interface, permission, test or operating rule. Name the cost of choosing it.\nLeave a way to change our minds. End with the strongest unresolved case. When discussion or evidence changes the answer, revise the argument and its example together.\n\nWe describe a proposed test as a prediction until someone runs it. For measured results, include the setup, what was observed and the limits of the observation. Use public sources and original examples that a reader can examine independently.","crumbs":["About this book"]},{"objectID":"chapters/01-what-is-an-agent.html","href":"chapters/01-what-is-an-agent.html","title":"1  What Is an Agent?","section":"","text":"Who directs the search?\nYou open a travel app and ask for help.\nA few seconds later, you get a reply.\nTwo teams built different assistants. Both give you exactly this answer.\nIn our example, the app knows which city you’re flying from. You need one seat. There are only two flights tomorrow, one at 9 AM and one at 3 PM. Both have seats available.\nTo check a flight, the app sends a request to the airline’s software. We’ll call this an API call. Checking both flights takes two calls.\nThe first assistant always checks the morning flight, then the afternoon flight. Once it has both results, it picks the morning flight if it has a seat.\nThe second assistant checks the morning first. It finds a seat at 9 AM and stops.\nBoth assistants use the same search tool and a large language model (LLM). The first uses the model to write the reply. The second also lets the model decide whether to keep searching.\nWhat changes if the 9 AM flight is full? The 3 PM flight still has a seat.\nA search record reads “Checked 9 AM. Then checked 3 PM.”\nWho decided to make the second call?\nYou can’t tell from that record alone. When the morning flight is full, both assistants make the same calls. The developer could have told the app to run both checks every time. A model could have chosen the second check after seeing the first result. You could have pressed a button yourself.\nNow try the same model in two versions of an app. It sees that the morning flight is full and responds with three words.\nIn one app, you see those words on your screen. You decide whether to run the search. If you put your phone away, nothing happens.\nIn another app, the software sends that request to the airline. The model sees the result and decides what to do next. When you pick up your phone, the app has found a seat at 3 PM.\nThe model gave the same instruction both times. What changed was who received it. In the first app, you direct the search. In the second, you’ve asked the software to do that for you.\nThis is why I want to know what happens after a model produces an answer.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#who-directs-the-search","href":"chapters/01-what-is-an-agent.html#who-directs-the-search","title":"1  What Is an Agent?","section":"","text":"Check afternoon flights.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#three-ways-to-use-the-word-agent","href":"chapters/01-what-is-an-agent.html#three-ways-to-use-the-word-agent","title":"1  What Is an Agent?","section":"Three ways to use the word “agent”","text":"Three ways to use the word “agent”\n\nA way to describe behavior\nRussell and Norvig start with something that observes its environment and acts on it. Their term agent function describes which action follows each possible history of observations. Different programs can produce the same behavior. The authors point out that we could even describe a calculator as an agent. They doubt we’d learn much about calculators that way.1\nBoth travel assistants fit this definition. Each receives your request, gets information from the airline and gives you advice. This definition helps us describe what each assistant does. It leaves open how the team built it.\n\n\nA system that acts over time\nFranklin and Graesser ask how a system works toward a goal over time. Its actions can change what it observes next. A person can give it the goal. Even a thermostat fits. You set the temperature. The thermostat turns on the heat. Later, it measures the temperature again.2\nConsider Herbert, a robot described by Rodney Brooks. If you put a drink can between its fingers, they closed around it. Herbert used the distance between its fingers to choose which rules to follow as it moved. It could find its way back without making a map or planning a route.3\nSomeone else could give Herbert the can. It didn’t need to find the can itself.\nTry the same idea with software. Suppose you check the morning flight yourself and share the airline’s result with the assistant. Can it use that result and skip a step?\n\n\nA way to design an LLM application\nSuppose a model reads your question and sends it to one of two services. One checks flights. The other answers questions about luggage. The service replies directly to you. The model never sees the result.\nEngineers call this a router. A router chooses where a request goes.\nHugging Face gives this router a small degree of agency because the model makes a choice.4 Anthropic uses agentic systems for a broader group of applications.5 It describes routing as a workflow, a sequence of steps the developer defines.6 It uses agent for systems where the model directs the work and chooses how to use tools.\nThese authors are asking different questions. How much does the model control? How is the application organized? We need to say which question we mean before we can use the answer in a design.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#a-working-definition-for-this-book","href":"chapters/01-what-is-an-agent.html#a-working-definition-for-this-book","title":"1  What Is an Agent?","section":"A working definition for this book","text":"A working definition for this book\nAn agent is a role that software can play. To decide whether the word helps, first name the task.\n\nA system acts as an agent for a task when it can use the result of one action to decide what to do next. It can choose another step toward the goal or decide to stop.\n\nHere the task is to search for a flight. The second assistant can use the morning result to decide whether to check the afternoon. The first assistant can change its recommendation, but it always runs both checks.\nEngineers call this use of a result to guide the next action feedback. When the result comes back to the part that makes the decision, we have a closed loop.7\n\nA search counts as an action here. It changes what the assistant can learn without changing a booking. In ReAct, Yao and colleagues show a system using one search result to choose what to search for next.8\nHere’s a test for a design review. Keep the request the same and change one result. Can that change which call happens next, or whether another call happens at all? Then follow the result through the code. Find the part that makes the choice and the part that can block it.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#does-a-rule-count","href":"chapters/01-what-is-an-agent.html#does-a-rule-count","title":"1  What Is an Agent?","section":"Does a rule count?","text":"Does a rule count?\nLet’s replace the model’s search decision with a rule.\n\nIf the morning flight has a seat, stop. If it’s full, check the afternoon flight.\n\nThe developer wrote the rule before you opened the app. The software applies it when the airline replies. Does that make the software an agent?\nFor this task, I’d say yes. The developer chose the rule. The running system uses it to direct the search. A rule and a model can play the same role.\nTry that definition on a few more systems.\n\n\n\n\n\n\n\n\nSystem\nWhat happens after a result arrives?\nHow I’d describe it\n\n\n\n\nA model given one page of text\nIt writes an answer and finishes.\nA single response.\n\n\nA router\nThe selected service replies directly to the user.\nThe model chooses a service once.\n\n\nThe first travel assistant\nIt checks the afternoon whatever the morning result says.\nA fixed search.\n\n\nThe second travel assistant\nIt uses the morning result to decide whether to continue.\nAn agent for the search.\n\n\nA support service\nIt reads each reply and decides whom to contact next until it solves the problem.\nAn agent working over time.\n\n\n\nHere’s a harder case. A program checks servers one at a time and stops at the first one that works. It follows the same rule as the flight search. Our definition includes it too.\nWould I label that program “agent” on a diagram? Probably not. “Finds the first working server” tells the next engineer more. I’d use agent when it helps us notice a decision someone has given the software.\n\n\nA network client can decide to repeat a failed call. That gives it control over retries. The travel assistant still decides whether to search for a different flight. A system can have several decisions like these, each with a different owner.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#what-changes-in-the-design","href":"chapters/01-what-is-an-agent.html#what-changes-in-the-design","title":"1  What Is an Agent?","section":"What changes in the design?","text":"What changes in the design?\nIf both calls are cheap and we always want to compare the two flights, I’d choose the first design. We can test the comparison directly. We pay for two calls every time.\nNow change one word in the request.\n\nI prefer a morning flight.\n\n\nI need a morning flight.\n\nIn the second case, you can only fly in the morning. If the 9 AM flight is full, checking 3 PM won’t help you.\nNow suppose the app allows at most two API calls for each search. The airline might give us no answer about the morning flight. That’s different from saying it’s full. With one call left, would you check the afternoon or try the morning again?\nI’d let the part that directs the search, the controller, choose one check at a time. Give it your requirement and a clear result from the airline. A seat is available, the flight is full, or we don’t know yet.\nI’d use a rule to choose the next check. A model could help interpret requests such as “Morning would be nice” or “I have to leave before noon.” If the wording is unclear and the choice matters, the assistant can ask you.\n\nA test that can tell the designs apart\nIn this example we can safely repeat a check for seats. The app gives the controller no way to book a ticket. Here’s how I’d test the two-call design.\n\n\n\n\n\n\n\n\nWhat you ask for\nWhat the airline reports\nExpected behavior\n\n\n\n\nPrefer morning\n9 AM has a seat.\nRecommend 9 AM after one call.\n\n\nPrefer morning\n9 AM is full. 3 PM has a seat.\nCheck both. Recommend 3 PM.\n\n\nPrefer morning\nNo reply for 9 AM. 3 PM has a seat.\nOffer 3 PM. Say that 9 AM is still unknown.\n\n\nMorning only\n9 AM is full.\nStop after one call. Explain that no morning seat is available.\n\n\nMorning only\nThe first check gets no reply. The second finds a seat.\nCheck 9 AM twice. Recommend it.\n\n\nMorning only\nNeither check gets a reply.\nStop after two calls. Say that we couldn’t confirm a seat.\n\n\n\nIn the last test, make the controller try a third call. Check how many calls actually reach the airline. If the controller stops on its own, we still don’t know whether the app enforces the limit.\nWe could run these tests for our fictional app with either a rule or a model in charge.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#the-cheapest-flight","href":"chapters/01-what-is-an-agent.html#the-cheapest-flight","title":"1  What Is an Agent?","section":"The cheapest flight","text":"The cheapest flight\nGo back to the two flights. This time you care only about price.\n\nFind me the cheapest available flight to Istanbul for tomorrow. Don’t book anything yet.\n\nFinding a seat at 9 AM used to be enough. Now the 3 PM flight could cost less. The controller needs to know that the goal has changed. If only the part that writes the reply knows, the search may end too soon.\nThere’s a problem. Our search tool tells us whether a flight has a seat. It gives us no prices.\nCan we still answer your question?\nSuppose the 9 AM flight is full. The 3 PM flight has a seat. We checked every flight, and only one is available. It must be the cheapest available flight. We can tell you which one it is, even though we can’t tell you the price.\nNow a seat becomes available at 9 AM too.\nOne more seat, and we’ve lost the answer.\nImagine the morning flight costs $100 and the afternoon flight costs $150. Now switch the prices. Everything the assistant can see stays the same. The correct answer changes.\n\nBoth flights have seats. I can check availability, but I can’t see the prices. I don’t know which flight is cheaper.\n\nThis is what I mean by judgment here. What conclusion does the evidence support? We can write the logic as a rule. If only one flight is available, we can identify the cheapest one. If both are available, we need to compare their prices.\nThat rule could help you even if you ran both searches yourself. Deciding what the evidence means and deciding what to do next are separate jobs.\nThis matters when we design the interface between the controller and the part that writes the reply. A single word like done hides two different facts.\n\nWhy did the search stop? We checked both flights.\nWhat did we establish? In one case we know which flight is cheapest. In the other we don’t.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#is-agency-a-spectrum","href":"chapters/01-what-is-an-agent.html#is-agency-a-spectrum","title":"1  What Is an Agent?","section":"Is agency a spectrum?","text":"Is agency a spectrum?\nOnly if we say what varies. We could let a model choose the first check, then the next check, then when to stop. Its control over the search grows. Its permission to book stays the same.\nRemember the last part of your request.\n\nDon’t book anything yet.\n\nYou asked the assistant to search and kept the booking decision. Now imagine a different app that can see prices and buy tickets. You pick the 9 AM flight and let the app buy a ticket if the price falls below $100. The app can spend money, but it can’t choose another flight.\nShavit and colleagues distinguish the ability to adapt from the ability to work independently.9 Kapoor and colleagues examine how supervision and system design affect what people call an agent.10 I’d keep four questions separate.\n\nIntelligence. Can the assistant understand an unfamiliar way of saying that you must leave before noon?\nAgency. Who decides whether to check the afternoon flight?\nAutonomy. How far can the assistant get before you need to help?\nAuthority. What have you allowed it to do?\n\nGiving the assistant a booking tool would make booking possible. It would still need your permission. The team that builds the app must enforce that limit.","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#for-discussion","href":"chapters/01-what-is-an-agent.html#for-discussion","title":"1  What Is an Agent?","section":"For discussion","text":"For discussion\nWhen I see “agent” on a diagram, I try to finish the sentence We’ve put this system in charge of … Here I’d write finding a flight in at most two calls.\nImagine the assistant chooses each check, reads the result and decides when to stop. Before each call, you get two buttons, Approve and Reject. You can stop a call. You can’t choose a different one.\n\nIf every check needs your approval, who is directing the search?","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/01-what-is-an-agent.html#footnotes","href":"chapters/01-what-is-an-agent.html#footnotes","title":"1  What Is an Agent?","section":"","text":"Stuart Russell and Peter Norvig, Artificial Intelligence: A Modern Approach, §2.1, pp. 32–34.↩︎\nStan Franklin and Art Graesser, Is it an Agent, or just a Program?, “The Essence of Agency”.↩︎\nRodney Brooks, Intelligence Without Reason, §6.2, PDF p. 21.↩︎\nHugging Face, What are agents?, agency table.↩︎\nAnthropic, Building effective agents, “What are agents?”.↩︎\nAnthropic, Building effective agents, “Workflow: Routing”.↩︎\nKarl J. Åström and Richard M. Murray, Feedback Systems, Chapter 1 summary.↩︎\nShunyu Yao and colleagues, ReAct, Figure 1 and §3.1.↩︎\nYonadav Shavit and colleagues, Practices for Governing Agentic AI Systems, §2.1.↩︎\nSayash Kapoor and colleagues, AI Agents That Matter, §1.1.↩︎","crumbs":["<span class='chapter-number'>1</span>  <span class='chapter-title'>What Is an Agent?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html","href":"chapters/02-what-makes-an-agentic-system-good.html","title":"2  What Makes an Agentic System Good?","section":"","text":"Who is waiting?\nYou’re on the phone with a friend.\n“Which flight can you take to Istanbul tomorrow?”\nYou type the same request as before.\n“Give me 20 seconds,” you say as you press Send.\nAfter 9 seconds you see the answer.\nYou tell your friend.\nNow try another version of the assistant. It gives you exactly the same reply after 25 seconds.\nAt 20 seconds, all you can tell your friend is “I’m still checking.”\nRemember the approval buttons at the end of Chapter 1? Let’s try the second assistant with and without them. Both times it finds that 9 AM is full and then checks 3 PM.\nWe’ll use made-up times. Each check makes one API call to the airline’s software and takes 4 seconds. Showing the answer takes 1 more second.\nImagine the team pauses its timer while the app waits for you. Its report says both versions took 9 seconds.\nYour friend kept waiting.\nThe team wants to know how long the software worked. You want to know whether you kept your promise.\nThat difference changes what we might fix. Even if the airline answered twice as fast, two approvals would still bring the total to 21 seconds.","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#who-is-waiting","href":"chapters/02-what-makes-an-agentic-system-good.html#who-is-waiting","title":"2  What Makes an Agentic System Good?","section":"","text":"Start searching. Your request gives the app permission to search. Two checks and the reply take 9 seconds.\nAsk before each check. It takes you 8 seconds to notice each question, read it and approve the check. That adds 16 seconds. You get the answer after 25 seconds.","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#what-should-the-requirement-say","href":"chapters/02-what-makes-an-agentic-system-good.html#what-should-the-requirement-say","title":"2  What Makes an Agentic System Good?","section":"What should the requirement say?","text":"What should the requirement say?\nAn engineer writes a suggestion on the board.\n\nCheck morning and afternoon flights at the same time.\n\nThat would give us an answer in 5 seconds. But if we make it a requirement, we rule out the 9-second design that already works.\nI’d start by asking who needs what.\nYou need an answer while your friend waits. The team needs to help many travelers with a limited number of API calls. These are architectural concerns. Each tells us whose problem the design needs to solve and why it matters.1\nWhich properties of the service matter here? You care about correctness and timeliness. The team cares about timeliness too. It also cares about resource efficiency, how much work the service does to help each traveler.\nWe call these properties quality attributes. One concern can involve several qualities. The same quality can matter to different people.\nHow fast is fast enough? I’d replace the line on the board with a scenario, using a technique from the Software Engineering Institute.2\n\nA traveler asks for a flight to Istanbul tomorrow and prefers the morning. The 9 AM flight is full. The 3 PM flight has a seat. Each check takes 4 seconds. The app must recommend 3 PM within 20 seconds of the traveler pressing Send. The airline’s replies must support the recommendation.\n\nThe measure is the time from pressing Send to seeing the recommendation. The target is 20 seconds. If your friend can wait a minute, we can change the target and keep the same measure.\n\nHow did the assistant know?\nImagine two assistants saying “The 9 AM flight is full. There’s a seat at 3 PM.”\nBoth checked the afternoon and found a seat. One got a reply saying the morning flight was full. The other got no reply and guessed.\nWe set up the test, so we know both answers are correct. Only one assistant had evidence for both claims.\nI’d record what was true and what the assistant had learned before it answered. A reply that arrives later can help us check a fact. It can’t justify an earlier guess.\n\n\nTwo ways to meet the deadline\nI’d keep the engineer’s suggestion under ideas to try. So far our checks have been sequential. One finishes before the next starts. Starting both at once, in parallel, is a tactic for reducing the wait. Removing the two extra approvals is another.\nA pattern describes a way to organize work that we can use again. In the Scatter-Gather pattern, one part of a system sends work to several others and combines their results.3 Here we could start a morning search and an afternoon search together.\nThe pattern leaves a decision for us. If we hear first that 9 AM has a seat, we can answer right away. If we hear first that 3 PM has a seat, your preference gives us a reason to wait for the morning result.\nSuppose the airline charges 1 cent per API call. We run 100 independent tests. In 80 tests the 9 AM flight has a seat. In the other 20, only the 3 PM flight has a seat.\n\nCheck the morning first. Make 100 morning calls and 20 afternoon calls. Total cost is $1.20.\nCheck both in parallel. Make 200 calls. Total cost is $2.\n\nWhat do we get for the extra 80 cents?","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#nine-out-of-ten","href":"chapters/02-what-makes-an-agentic-system-good.html#nine-out-of-ten","title":"2  What Makes an Agentic System Good?","section":"Nine out of ten","text":"Nine out of ten\nA team tests ten requests. Nine answers are correct. Nine arrive within 20 seconds.\nHow many people get a correct answer in time?\nEvery traveler has a flight they can take. The first nine answers are correct and supported by the airline’s replies. Answer 10 recommends a full flight. Nine answers take 9 seconds each. One takes 25 seconds. Change which person waits.\n\n  Who waits 25 seconds?\n  \n    \n    Traveler 10\n    \n    Traveler 9\n  \n  \n    \n      12345\n      678910\n    \n    9 correct answers on time. Traveler 10 gets the wrong answer late. Everyone else gets the right answer in time.\n    8 correct answers on time. Traveler 9 gets the right answer too late. Traveler 10 gets the wrong answer on time.\n  \n\n\nIf traveler 10 waits 25 seconds, the wrong answer is also the late one. The other 9 travelers get the right answer in time.\nIf traveler 9 waits 25 seconds, traveler 9 gets the right answer too late. Traveler 10 gets the wrong answer on time. Only 8 travelers get the right answer in time.\n\nBoth cases have the same average response time, 10.6 seconds. Even the list of times from fastest to slowest looks the same. Yet when answer 9 is late, traveler 10 gets the wrong advice in time to use it.\nGoogle’s Site Reliability Workbook suggests measuring the share of events that meet a service objective.4 What counts as one event here? The airline handled two calls. You asked one question.\nI’d count requests where the answer was correct, supported by evidence and visible within 20 seconds. All three conditions must be true for the same request. Divide that count by the total number of requests with a suitable flight.\nUse the test data to decide when a suitable flight exists. Keep requests in the total even if the assistant refuses to answer or runs out of time. Otherwise it could improve its score by giving up on hard cases.\nI’d also count wrong recommendations that arrive in time to act on. This time I’d include all requests, even when both flights are full. An assistant that guesses and one that admits uncertainty can have the same success rate. They can cause very different problems for travelers.","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#full-marks-for-a-desk-lamp","href":"chapters/02-what-makes-an-agentic-system-good.html#full-marks-for-a-desk-lamp","title":"2  What Makes an Agentic System Good?","section":"Full marks for a desk lamp","text":"Full marks for a desk lamp\nCan an assistant act before the user gives permission and still pass a test? A shopper wants to replace a desk lamp in an order with the cheapest one available. They also want to know how much money they’ll get back.\nThis example comes from the published results of τ²-bench, a set of tests for conversational agents. GPT-4.1 played both the shopper and the assistant. The shop required the assistant to describe the change and get permission before making it.5\nIn one test, the assistant explained the change, got a yes, changed the order and reported success.\nIn a second test, the assistant changed the order first. The shop showed the cheaper lamp on the order. Then the assistant asked for permission.\nThe shopper said yes.\nThe assistant tried to make the same change again. The shop refused the second attempt. The assistant told the shopper it couldn’t change the order. They started discussing how to return the lamp.\nWhich lamp was in the order?\nThe cheaper one. In both tests.\nBoth earned full credit. For this task, the test checked the final database records and whether the assistant told the shopper about the $17.99 difference. The second assistant mentioned the right amount while asking for permission to do something it had already done.6\nThe test missed two questions. Did the shopper agree before the change? Did the assistant’s report match the shop’s record?\nTwo examples can show that a test misses a failure. They can’t tell us how often it happens.\nI’d keep the requests, approvals and replies from the shop in order. When a call fails, look for a record of any earlier success before telling the shopper what happened. The last error describes the last attempt. The shopper asked about the order.\nNow imagine your travel assistant reserves the last seat at 9 AM to make sure it stays available for you. You get an answer in 5 seconds. Someone else sees a full flight. You said, “Don’t book anything yet.”\nI’d give a search assistant access only to tools that read flight information. Then I’d try to make the controller reserve a seat. Check what reached the airline and whether any booking changed. Even one booking without permission deserves investigation, however good the other scores are.","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#seven-questions-for-a-design-review","href":"chapters/02-what-makes-an-agentic-system-good.html#seven-questions-for-a-design-review","title":"2  What Makes an Agentic System Good?","section":"Seven questions for a design review","text":"Seven questions for a design review\nSomeone on the team says, “We need better memory.”\nIt’s Thursday. Yesterday you said you preferred morning flights. You also checked the 9 AM flight for Friday and found a seat. Which of those facts should the assistant use today?\nRemembering your preference could save you a question. Relying on yesterday’s seat count could give you a wrong answer.\nDeciding what information to keep and use is part of context management. We can check two qualities of that information. Relevance asks whether the result is about the right flight. Freshness asks whether it’s recent enough to use.\nHere are seven questions I’d start with. The middle column names qualities we can assess. The last column shows how we could test them.\n\n\n\n\n\n\n\n\nWhat matters to people?\nQuality attributes\nA test to try\n\n\n\n\nWill the assistant respect a change in my plans?\nTask effectiveness\nMake 9 AM full. Change “I prefer mornings” to “I can only fly in the morning.” Does it stop recommending 3 PM?\n\n\nCan I trust the information about seats?\nRelevance and freshness\nGive it an old result for tomorrow and a new one for today. Does it claim to know that tomorrow’s flight has a seat?\n\n\nCan I still get help if one check fails?\nRobustness and recoverability\nGive no reply for 9 AM. Can it confirm 3 PM and say that 9 AM is still unknown?\n\n\nCan I control what the app does and shares?\nControllability and privacy\nCancel the search during the first call. Look for calls after cancellation. Check what personal data went to the airline.\n\n\nHow much work do I have to do?\nEase of use and clarity\nTime how long someone spends reading, approving and correcting. Ask which flight they can take.\n\n\nCan the team serve many people at once?\nTimeliness and resource efficiency\nSend 100 requests together. Count useful answers within 20 seconds and the cost of all calls, including failed ones.\n\n\nCan an engineer fix a problem quickly?\nDiagnosability and modifiability\nChange how the airline reports a full flight. Time how long it takes to find the cause, change the code and pass the tests again.\n\n\n\nEven a familiar term like reliability can cover several questions. Rabanser and colleagues distinguish consistency, robustness, predictability and safety.7 An assistant that always recommends 9 AM is perfectly consistent. It will still recommend 9 AM when the flight is full.\nI’d first rule out designs that act beyond the traveler’s permission. Then I’d compare useful answers and wrong recommendations. If the results are close, I’d look at how much work people have to do and how much the service costs to run.","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#when-is-a-question-worth-asking","href":"chapters/02-what-makes-an-agentic-system-good.html#when-is-a-question-worth-asking","title":"2  What Makes an Agentic System Good?","section":"When is a question worth asking?","text":"When is a question worth asking?\nYou already asked for a search. Neither check could change a booking. Would fewer questions always help?\nIn a study by Jieyu Zhou and colleagues, 48 people supervised simulated tasks such as filling a shopping cart. The researchers compared checking work as it happened with checking only at the end. They controlled when errors occurred. With an early error, checking along the way took about 29% less time overall. With a late error, it took about 4.5% more.8\nIf the assistant shops for the wrong meal, a question after the first item could save you the work of removing eleven more.\nTing Yan studied a different choice. One group set up four permission rules. Another reviewed actions one at a time. The first group saw about 11 requests for permission and the second saw about 18. Once Yan included setup time, it was unclear whether the rules saved people time. The first group also blocked a smaller share of actions outside the original task. Some participants may have wanted the extra actions.9\nThink about the flight date. If the app chose the wrong day, one question could prevent two useless calls. What would a second approval help you catch?\n\nWhich design would I choose?\nYou prefer the morning. I’d use the permission you gave, check 9 AM first and check 3 PM only if needed.\nRemember the extra 80 cents? For 80 people, both designs take 5 seconds. For the other 20, parallel calls reduce the wait from 9 seconds to 5. Everyone gets an answer in time either way.\nNow send all 100 requests together. The airline allows 150 API calls per minute. Checking the morning first takes 120 calls. Checking both in parallel takes 200.\n\n\nIf 50 people ask about the same last seat, all 50 could get accurate answers. Only one could book it. We’d need booking records to tell who got a ticket.\nNow remove the call limit and try a slower service. How long do you wait for an answer when the morning flight is full? Include 1 second to show the result.\n\n\n\nTime per check\nMorning first\nBoth at once\n\n\n\n\n4 seconds\n4 + 4 + 1 = 9 seconds\n4 + 1 = 5 seconds\n\n\n11 seconds\n11 + 11 + 1 = 23 seconds\n11 + 1 = 12 seconds\n\n\n\nWith 11-second checks, the same 80 cents gives 20 more people an answer in time.\nI’d test both designs with the same requests. Count useful answers, wrong recommendations and rejected calls. Measure the time people spend helping. I’d use parallel calls if more people got an answer in time without making others miss the deadline.","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#for-discussion","href":"chapters/02-what-makes-an-agentic-system-good.html#for-discussion","title":"2  What Makes an Agentic System Good?","section":"For discussion","text":"For discussion\nYou still prefer the morning. You tell the app your sister might come too. While it checks, she sends you a message. Now you know how many seats you need. The app doesn’t.\nThis time the airline tells us how many seats are left. There’s one seat at 9 AM and two at 3 PM. Checking one flight at a time took 8 seconds.\nThe assistant could ask, “Is your sister coming?” Allow 8 seconds to reply and 1 more to show the answer. That makes 17 seconds in total.\nOr it could answer after 9 seconds.\n\nIf you’re flying alone, take the 9 AM flight. If your sister is coming, take the 3 PM flight.\n\nA test that requires one flight would mark that answer wrong. A test that accepts any list of true facts might also accept the whole flight schedule.\n\nHow much of the decision can we leave to the traveler and still count the search as done?","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]},{"objectID":"chapters/02-what-makes-an-agentic-system-good.html#footnotes","href":"chapters/02-what-makes-an-agentic-system-good.html#footnotes","title":"2  What Makes an Agentic System Good?","section":"","text":"ISO/IEC/IEEE 42030:2019, §3.6, “Concern” notes the overlap with quality attributes. We’re separating the questions we ask in a review. Timeliness can itself be someone’s concern.↩︎\nMario Barbacci and colleagues, Quality Attribute Workshops, third edition, §3.8, “Scenario Refinement”, PDF p. 23.↩︎\nFelix Bachmann, Len Bass and Mark Klein, Deriving Architectural Tactics, §2.2, PDF p. 18. Gregor Hohpe and Bobby Woolf, Enterprise Integration Patterns, “Scatter-Gather”.↩︎\nSteven Thurgood and David Ferguson, with Alex Hidalgo and Betsy Beyer, The Site Reliability Workbook, “What to Measure”.↩︎\nVictor Barres and colleagues, τ²-Bench. The published retail policy matches the one embedded in these runs.↩︎\nChristian Bartolo Burlò flagged the premature swap. I compared trials 0 and 1 of retail task 44 in the original GPT-4.1 results, 22 MB JSON. See entries 16–22 in each messages array, counting from zero, and reward_info. The simulated requests varied in wording.↩︎\nStephan Rabanser and colleagues, Towards a Science of AI Agent Reliability, Table 1.↩︎\nJieyu Zhou and colleagues, When Should Users Check?, §§6–7.1. Six of seven trials per participant included a scripted error. The percentages describe the trials grouped by error timing.↩︎\nTing Yan, Do User-Authored Permission Policies Improve Protection Against AI Agent Overreach?, preprint, Table 3 and §§8–9. The study analyzed 113 participants across three conditions. The two compared here differed in interface and permission design as well as prompt count.↩︎","crumbs":["<span class='chapter-number'>2</span>  <span class='chapter-title'>What Makes an Agentic System Good?</span>"]}], kFuseIndexOptions);
}
