// ==UserScript==
// @name         Twitch Resizable Chat
// @namespace    utilities
// @version      1.0
// @description  Makes Twitch chat resizable in theater mode.
// @author       vinists
// @match        https://www.twitch.tv/*
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    const STORAGE_KEY = 'twitch_chat_width_theater_mode';
    const DEFAULT_WIDTH_PX = 340;
    const MIN_WIDTH_PX = 280;
    const MAX_WIDTH_PX = 800;

    let chatOuterContainer = null;
    let chatInnerContainer = null;
    let videoPlayerContainer = null;
    let resizeHandle = null;
    let isResizing = false;
    let initialX = 0;
    let initialWidth = 0;
    let scriptInitialized = false;

    function addCustomCSS() {
        GM_addStyle(`
            .chat-resize-handle {
                position: absolute;
                left: 0;
                top: 0;
                bottom: 0;
                width: 8px;
                cursor: col-resize;
                z-index: 9999;
                transform: translateX(-50%);
            }
            .chat-resize-handle::before {
                content: '';
                position: absolute;
                left: 50%;
                top: 0;
                bottom: 0;
                width: 2px;
                transform: translateX(-50%);
                background-color: transparent;
                transition: background-color 0.2s ease-in-out;
            }
            .chat-resize-handle:hover::before {
                background-color: #9147ff; /* Twitch purple */
            }
        `);
    }

    /**
     * Applies a given width to the chat and resizes the video player accordingly.
     * @param {number} width - The new width for the chat in pixels.
     */
    function applyWidth(width) {
        if (chatOuterContainer && chatInnerContainer && videoPlayerContainer) {
            const clampedWidth = Math.max(MIN_WIDTH_PX, Math.min(width, MAX_WIDTH_PX));

            chatOuterContainer.style.width = `${clampedWidth}px`;
            chatInnerContainer.style.width = `${clampedWidth}px`;

            videoPlayerContainer.style.width = `calc(100% - ${clampedWidth}px)`;
        }
    }

    function startResize(e) {
        e.preventDefault();
        isResizing = true;
        initialX = e.clientX;
        initialWidth = chatOuterContainer.offsetWidth;
        document.addEventListener('mousemove', doResize);
        document.addEventListener('mouseup', stopResize);
        document.body.style.userSelect = 'none';
        document.body.style.pointerEvents = 'none';
    }

    function doResize(e) {
        if (!isResizing) return;
        const deltaX = e.clientX - initialX;
        const newWidth = initialWidth - deltaX;
        applyWidth(newWidth);
    }

    function stopResize() {
        if (!isResizing) return;
        isResizing = false;
        document.removeEventListener('mousemove', doResize);
        document.removeEventListener('mouseup', stopResize);
        document.body.style.userSelect = '';
        document.body.style.pointerEvents = '';
        const finalWidth = chatOuterContainer.offsetWidth;
        GM_setValue(STORAGE_KEY, finalWidth);
    }

    function initialize() {
        chatOuterContainer = document.querySelector('.right-column.right-column--theatre');
        chatInnerContainer = document.querySelector('.channel-root__right-column');
        videoPlayerContainer = document.querySelector('.persistent-player--theatre');

        if (!chatOuterContainer || !chatInnerContainer || !videoPlayerContainer) {
            return;
        }

        console.log("Twitch Resizable Chat: Theater mode detected. Initializing.");
        scriptInitialized = true;

        const savedWidth = GM_getValue(STORAGE_KEY, DEFAULT_WIDTH_PX);
        applyWidth(savedWidth);

        resizeHandle = document.createElement('div');
        resizeHandle.className = 'chat-resize-handle';
        chatOuterContainer.appendChild(resizeHandle);
        resizeHandle.addEventListener('mousedown', startResize);
    }

    function cleanup() {
        if (resizeHandle) {
            resizeHandle.remove();
            resizeHandle = null;
        }

        if (chatOuterContainer) chatOuterContainer.style.width = '';
        if (chatInnerContainer) chatInnerContainer.style.width = '';
        if (videoPlayerContainer) videoPlayerContainer.style.width = '';

        chatOuterContainer = null;
        chatInnerContainer = null;
        videoPlayerContainer = null;
        scriptInitialized = false;
        console.log("Twitch Resizable Chat: Theater mode exited. Cleaned up styles.");
    }

    addCustomCSS();

    const observer = new MutationObserver(() => {
        const theaterModeActive = document.querySelector('.right-column.right-column--theatre');

        if (theaterModeActive && !scriptInitialized) {
            setTimeout(initialize, 500);
        } else if (!theaterModeActive && scriptInitialized) {
            cleanup();
        }
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

})();