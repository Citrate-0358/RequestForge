/**
 * Burp Web Clone - Decoder Module
 * Advanced encoding/decoding utilities
 */

// Additional decoder utilities
const DecoderUtils = {
    /**
     * Format JSON string
     */
    formatJSON(jsonString) {
        try {
            const parsed = JSON.parse(jsonString);
            return JSON.stringify(parsed, null, 2);
        } catch (e) {
            return `Error: ${e.message}`;
        }
    },
    
    /**
     * Minify JSON
     */
    minifyJSON(jsonString) {
        try {
            const parsed = JSON.parse(jsonString);
            return JSON.stringify(parsed);
        } catch (e) {
            return `Error: ${e.message}`;
        }
    },
    
    /**
     * HTML encode
     */
    htmlEncode(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    },
    
    /**
     * HTML decode
     */
    htmlDecode(str) {
        const e = document.createElement('textarea');
        e.innerHTML = str;
        return e.value;
    },
    
    /**
     * Convert string to morse code
     */
    toMorse(str) {
        const morseMap = {
            'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
            'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
            'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
            'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
            'Y': '-.--', 'Z': '--..', '0': '-----', '1': '.----', '2': '..---',
            '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...',
            '8': '---..', '9': '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..',
            "'": '.----.','"': '.-..-.', '!': '-.-.--', '/': '-..-.', '(': '-.--.', 
            ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-',
            '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.', '$': '...-..-',
            '@': '.--.-.'
        };
        
        return str.toUpperCase().split('').map(char => {
            return morseMap[char] || char;
        }).join(' ');
    },
    
    /**
     * Replace multiple encodings
     */
    doubleURLDecode(str) {
        return decodeURIComponent(decodeURIComponent(str));
    },
    
    /**
     * Detect encoding type
     */
    detectEncoding(str) {
        const tests = [
            { name: 'Base64', test: /^[A-Za-z0-9+/=]+$/, validate: (s) => s.length % 4 === 0 },
            { name: 'Hex', test: /^[0-9A-Fa-f]+$/, validate: (s) => s.length % 2 === 0 },
            { name: 'URL Encoded', test: /%[0-9A-Fa-f]{2}/ },
            { name: 'JSON', test: /^[\{\[].*[\}\]]$/, validate: (s) => { try { JSON.parse(s); return true; } catch { return false; } } }
        ];
        
        const detected = [];
        tests.forEach(t => {
            if (t.test.test(str)) {
                if (!t.validate || t.validate(str)) {
                    detected.push(t.name);
                }
            }
        });
        
        return detected.length > 0 ? detected : ['Plain text'];
    }
};

// JSON Format button
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('json-format-btn')) {
        document.getElementById('json-format-btn').addEventListener('click', () => {
            const input = document.getElementById('json-input').value;
            const formatted = DecoderUtils.formatJSON(input);
            document.getElementById('json-output').querySelector('pre').textContent = formatted;
        });
        
        document.getElementById('json-minify-btn').addEventListener('click', () => {
            const input = document.getElementById('json-input').value;
            const minified = DecoderUtils.minifyJSON(input);
            document.getElementById('json-output').querySelector('pre').textContent = minified;
        });
    }
});
