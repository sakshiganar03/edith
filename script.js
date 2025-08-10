// public/script.js
document.addEventListener('DOMContentLoaded', () => {
    const queryForm = document.getElementById('query-form');
    const queryInput = document.getElementById('query-input');
    const submitBtn = document.getElementById('submit-btn');
    const responseArea = document.getElementById('response-area');

    queryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const prompt = queryInput.value.trim();
        if (!prompt) return;

        // --- UI updates for loading state ---
        setLoading(true);
        responseArea.innerHTML = ''; // Clear previous response

        try {
            // --- Call our own backend proxy ---
            const response = await fetch('/api/gemini', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt: prompt }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'An unknown error occurred.');
            }

            const data = await response.json();
            const textResponse = data.candidates[0].content.parts[0].text;

            displayResponse(textResponse);

        } catch (error) {
            console.error('Error:', error);
            displayError(error.message);
        } finally {
            // --- Restore UI after completion ---
            setLoading(false);
        }
    });

    function setLoading(isLoading) {
        queryInput.disabled = isLoading;
        submitBtn.disabled = isLoading;

        if (isLoading) {
            submitBtn.innerHTML = '<div class="loader"></div><span>Executing...</span>';
        } else {
            submitBtn.innerHTML = '<span>Execute</span>';
        }
    }

    function displayResponse(text) {
        const responseHeader = `
            <div class="response-header">
                <div class="response-indicator"></div>
                EDITH Response:
            </div>`;
        
        const responseContent = document.createElement('div');
        responseContent.className = 'response-content';
        
        responseArea.innerHTML = responseHeader;
        responseArea.appendChild(responseContent);

        // Typewriter effect
        let i = 0;
        const intervalId = setInterval(() => {
            if (i < text.length) {
                responseContent.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(intervalId);
            }
        }, 15); // Adjust typing speed here
    }

    function displayError(errorMessage) {
        responseArea.innerHTML = `
            <div class="error-message">
                <strong>System Alert:</strong> ${errorMessage}
            </div>`;
    }
});
