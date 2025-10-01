// ==UserScript==
// @name         Genius Lyrics Copier
// @namespace    utilities
// @version      1.0
// @description  Adds a button to Genius.com to copy lyrics, prepended with Artist and Song Title.
// @author       vinists
// @match        *://genius.com/*-lyrics
// @grant        GM_addStyle
// @grant        GM_setClipboard
// ==/UserScript==

(function() {
    'use strict';

    const lyricsContainerSelector = 'div[data-lyrics-container="true"]';
    const excludeSelector = '[data-exclude-from-selection="true"]';
    const songTitleSelector = 'h1[class*="SongHeader-desktop__Title"]';
    const artistNameSelector = 'div[class*="SongHeader-desktop"] a[href*="/artists/"]';


    function getTextFromElement(element) {
        let html = element.innerHTML.replace(/<br\s*\/?>/gi, '\n');
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        return tempDiv.textContent || "";
    }


    function copyLyricsToClipboard() {
        const titleElement = document.querySelector(songTitleSelector);
        const artistElement = document.querySelector(artistNameSelector);

        const songName = titleElement ? titleElement.textContent.trim() : "Unknown Song";
        const artistName = artistElement ? artistElement.textContent.trim() : "Unknown Artist";

        const header = `${artistName} - ${songName}:`;

        const lyricElements = document.querySelectorAll(lyricsContainerSelector);
        if (lyricElements.length === 0) {
            alert("No lyrics containers found on this page. The script might need an update.");
            return;
        }

        const rawLyrics = Array.from(lyricElements)
            .map(el => {
                const clone = el.cloneNode(true);
                clone.querySelectorAll(excludeSelector).forEach(excludeEl => excludeEl.remove());
                return getTextFromElement(clone);
            })
            .join('\n\n');

        const cleanedLyrics = rawLyrics.replace(/\n{3,}/g, '\n\n').trim();
        const finalOutput = `${header}\n\n${cleanedLyrics}`;

        navigator.clipboard.writeText(finalOutput).then(() => {
            const button = document.getElementById('copy-lyrics-button');
            button.textContent = '✅ Copied!';
            button.style.backgroundColor = '#28a745';
            setTimeout(() => {
                button.textContent = '📋 Copy Lyrics';
                button.style.backgroundColor = '#333';
            }, 2000);
        }).catch(err => {
            console.error('Could not copy text: ', err);
            alert('Failed to copy lyrics. See browser console for details.');
        });
    }

    window.addEventListener('load', function() {
        if (document.querySelector(lyricsContainerSelector)) {
            const copyButton = document.createElement('button');
            copyButton.id = 'copy-lyrics-button';
            copyButton.textContent = '📋 Copy Lyrics';
            copyButton.addEventListener('click', copyLyricsToClipboard);
            document.body.appendChild(copyButton);

            GM_addStyle(`
                #copy-lyrics-button {
                    position: fixed;
                    bottom: 25px;
                    right: 25px;
                    z-index: 9999;
                    padding: 12px 18px;
                    font-size: 14px;
                    font-weight: bold;
                    color: white;
                    background-color: #333;
                    border: 1px solid #555;
                    border-radius: 8px;
                    cursor: pointer;
                    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
                    transition: all 0.2s ease-in-out;
                }
                #copy-lyrics-button:hover {
                    background-color: #555;
                    transform: translateY(-2px);
                }
            `);
        }
    });

})();