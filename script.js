const modal = document.getElementById('conversionModal');
const conversionTitle = document.getElementById('conversionTitle');
const conversionSubtitle = document.getElementById('conversionSubtitle');
const progressBar = document.getElementById('progressBar');
const statusText = document.getElementById('statusText');
const selectionContainer = document.getElementById('selectionContainer');
const animationContainer = document.getElementById('animationContainer');
const resultContainer = document.getElementById('resultContainer');
const origamiWrapper = document.querySelector('.origami-wrapper');
const fileInput = document.getElementById('fileInput');
const convertedFileName = document.getElementById('convertedFileName');
const selectionIcon = document.getElementById('selectionIcon');

const iconColors = {
    'JPG': '#f4b400',
    'WORD': '#2b579a',
    'PDF': '#e2574c',
    'POWERPOINT': '#d24726',
    'EXCEL': '#217346'
};

const mimeTypes = {
    'JPG': 'image/jpeg, image/png',
    'WORD': '.doc, .docx, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'PDF': 'application/pdf',
    'POWERPOINT': '.ppt, .pptx, application/vnd.ms-powerpoint, application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'EXCEL': '.xls, .xlsx, application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
};

let currentConversion = null;
let convertedFileUrl = null;

function startConversion(fromType, toType, fromIcon, toIcon) {
    // Save current conversion info
    currentConversion = { fromType, toType, fromIcon, toIcon };
    
    // Set Modal Content
    conversionTitle.innerText = `Convert ${fromType} to ${toType}`;
    conversionSubtitle.innerText = 'Please select your document to begin.';
    selectionIcon.className = `fa-solid ${fromIcon} icon-large`;
    selectionIcon.style.color = iconColors[fromType];
    
    // Set accept attribute based on fromType
    if (mimeTypes[fromType]) {
        fileInput.accept = mimeTypes[fromType];
    } else {
        fileInput.removeAttribute('accept');
    }
    
    // Reset file input value
    fileInput.value = '';
    
    // Set UI State 1: Selection
    selectionContainer.style.display = 'flex';
    animationContainer.style.display = 'none';
    resultContainer.style.display = 'none';
    
    // Show Modal
    modal.classList.add('active');
}

function startTool(toolName, iconClass, colorClass) {
    currentConversion = { fromType: 'PDF', toType: 'PDF', fromIcon: iconClass, toIcon: 'fa-file-pdf' };
    
    conversionTitle.innerText = toolName;
    conversionSubtitle.innerText = 'Please select your PDF document to begin.';
    
    const colorMap = {
        'text-blue': '#2b579a',
        'text-orange': '#d24726',
        'text-green': '#217346',
        'text-yellow': '#f4b400',
        'text-dark': '#333333'
    };
    
    selectionIcon.className = `fa-solid ${iconClass} icon-large`;
    selectionIcon.style.color = colorMap[colorClass] || '#e2574c';
    
    fileInput.accept = mimeTypes['PDF'];
    fileInput.value = '';
    
    selectionContainer.style.display = 'flex';
    animationContainer.style.display = 'none';
    resultContainer.style.display = 'none';
    
    modal.classList.add('active');
}

function triggerFileInput() {
    fileInput.click();
}

// Handle file selection
fileInput.addEventListener('change', (event) => {
    if (event.target.files && event.target.files.length > 0) {
        const file = event.target.files[0];
        runAnimation(file);
    }
});

function runAnimation(file) {
    if (!currentConversion) return;
    
    const fileName = file.name;
    const { fromType, toType, fromIcon, toIcon } = currentConversion;

    // Update Subtitle
    conversionSubtitle.innerText = 'Please wait while your document is being transformed.';
    convertedFileName.innerText = fileName;
    
    // Set Colors and Icons for Animation
    const sourceIconFront = document.getElementById('sourceIconFront');
    const sourceIconBack = document.getElementById('sourceIconBack');
    const targetIconTarget = document.getElementById('targetIconTarget');
    
    sourceIconFront.innerHTML = `<i class="fa-solid ${fromIcon}" style="color: ${iconColors[fromType]}"></i>`;
    sourceIconBack.innerHTML = `<i class="fa-solid ${fromIcon}" style="color: ${iconColors[fromType]}"></i>`;
    targetIconTarget.innerHTML = `<i class="fa-solid ${toIcon}" style="color: ${iconColors[toType]}"></i>`;

    // Set UI State 2: Animation
    selectionContainer.style.display = 'none';
    animationContainer.style.display = 'flex';
    resultContainer.style.display = 'none';
    progressBar.style.width = '0%';
    statusText.innerText = 'Preparing...';
    origamiWrapper.classList.remove('is-animating');
    
    // Force reflow
    void origamiWrapper.offsetWidth;

    let isApiDone = false;
    let apiSuccess = false;
    convertedFileUrl = null;

    // Start API Call
    convertFileAPI(file, toType).then(url => {
        isApiDone = true;
        if (url) {
            apiSuccess = true;
            convertedFileUrl = url;
        } else {
            apiSuccess = false;
        }
    });

    // Start Animation Sequence
    setTimeout(() => {
        origamiWrapper.classList.add('is-animating');
        statusText.innerText = 'Folding document...';
        
        let progress = 0;
        const intervalTime = 50;
        
        const interval = setInterval(() => {
            // Dynamic progress based on API state
            if (progress < 85) {
                progress += 1.5; // Normal animation speed up to 85%
            } else if (progress >= 85 && progress < 95 && !isApiDone) {
                progress += 0.05; // Slow down drastically, waiting for API
                statusText.innerText = 'Converting at server...';
            } else if (isApiDone) {
                progress += 3; // Speed up once API finishes
            }
            
            if (progress > 100) progress = 100;
            progressBar.style.width = `${progress}%`;
            
            if (progress >= 30 && progress < 40) {
                if(!isApiDone) statusText.innerText = 'Transforming format...';
            } else if (progress >= 50 && progress < 55) {
                // Halfway through (while folded and spinning), swap the front faces to the target icon
                sourceIconFront.innerHTML = `<i class="fa-solid ${toIcon}" style="color: ${iconColors[toType]}"></i>`;
                sourceIconBack.innerHTML = `<i class="fa-solid ${toIcon}" style="color: ${iconColors[toType]}"></i>`;
            } else if (progress >= 80 && progress < 85) {
                if(!isApiDone) statusText.innerText = 'Finalizing...';
            }

            if (progress >= 100) {
                clearInterval(interval);
                if (apiSuccess) {
                    statusText.innerText = 'Done!';
                    progressBar.style.backgroundColor = '#4caf50'; // Reset in case it was error before
                    setTimeout(showResult, 500); // Wait a bit after 100%
                } else {
                    statusText.innerText = 'Conversion Failed. Check API Secret/Console.';
                    progressBar.style.backgroundColor = '#dc3545'; // Error color
                }
            }
        }, intervalTime);
    }, 500);
}

async function convertFileAPI(file, toType) {
    const fromExt = file.name.split('.').pop().toLowerCase();
    
    let toExt = 'pdf';
    if (toType === 'JPG') toExt = 'jpg';
    else if (toType === 'WORD') toExt = 'docx';
    else if (toType === 'POWERPOINT') toExt = 'pptx';
    else if (toType === 'EXCEL') toExt = 'xlsx';
    
    // --- GANTI STRING INI DENGAN SECRET KEY DARI CONVERTAPI.COM ---
    const secret = 'SdyGKjqGz9JNzKe5kforqBRU1E4kzuiI'; 
    // --------------------------------------------------------------
    
    if (secret === 'YOUR_CONVERTAPI_SECRET_HERE') {
        console.warn("Please add your ConvertAPI secret key in script.js.");
        return null; // Return null so UI shows error
    }

    const formData = new FormData();
    formData.append('File', file);
    
    try {
        const response = await fetch(`https://v2.convertapi.com/convert/${fromExt}/to/${toExt}?Secret=${secret}`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.Files && data.Files.length > 0) {
            return data.Files[0].Url; // URL from ConvertAPI for direct download
        } else {
            console.error('ConvertAPI Error:', data);
            return null;
        }
    } catch (error) {
        console.error('Network Error:', error);
        return null;
    }
}

function showResult() {
    // Set UI State 3: Result
    conversionSubtitle.innerText = 'Conversion successful!';
    animationContainer.style.display = 'none';
    resultContainer.style.display = 'block';
}

function downloadFile() {
    if (!convertedFileUrl) return;
    
    // Trigger download using the real API URL
    const link = document.createElement('a');
    link.href = convertedFileUrl;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Close modal after brief delay
    setTimeout(() => {
        closeModal();
    }, 500);
}

function closeModal() {
    modal.classList.remove('active');
    currentConversion = null;
}

// Close modal when clicking outside
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});
