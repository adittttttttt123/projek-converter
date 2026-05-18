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
        runAnimation(file.name);
    }
});

function runAnimation(fileName) {
    if (!currentConversion) return;
    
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

    // Start Animation Sequence
    setTimeout(() => {
        origamiWrapper.classList.add('is-animating');
        statusText.innerText = 'Folding document...';
        
        let progress = 0;
        const totalDuration = 3000;
        const intervalTime = 60;
        const totalSteps = totalDuration / intervalTime; // 50
        
        const interval = setInterval(() => {
            progress += (100 / totalSteps); 
            progressBar.style.width = `${progress}%`;
            
            if (progress >= 30 && progress < 40) {
                statusText.innerText = 'Transforming format...';
            } else if (progress >= 50 && progress < 55) {
                // Halfway through (while folded and spinning), swap the front faces to the target icon
                sourceIconFront.innerHTML = `<i class="fa-solid ${toIcon}" style="color: ${iconColors[toType]}"></i>`;
                sourceIconBack.innerHTML = `<i class="fa-solid ${toIcon}" style="color: ${iconColors[toType]}"></i>`;
            } else if (progress >= 80 && progress < 85) {
                statusText.innerText = 'Finalizing...';
            }

            if (progress >= 100) {
                clearInterval(interval);
                setTimeout(showResult, 500); // Wait a bit after 100%
            }
        }, intervalTime); // 3 seconds total
    }, 500);
}

function showResult() {
    // Set UI State 3: Result
    conversionSubtitle.innerText = 'Conversion successful!';
    animationContainer.style.display = 'none';
    resultContainer.style.display = 'block';
}

function downloadFile() {
    if (!currentConversion) return;
    
    const originalName = convertedFileName.innerText || 'document';
    const nameWithoutExt = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
    
    let ext = '.pdf';
    if (currentConversion.toType === 'JPG') ext = '.jpg';
    else if (currentConversion.toType === 'WORD') ext = '.docx';
    else if (currentConversion.toType === 'POWERPOINT') ext = '.pptx';
    else if (currentConversion.toType === 'EXCEL') ext = '.xlsx';
    
    const newFileName = `${nameWithoutExt}_converted${ext}`;
    
    // Create a dummy blob for the download
    const content = "This is a dummy converted file from FormatFlow.";
    const blob = new Blob([content], { type: 'application/octet-stream' });
    
    // Trigger download
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = newFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
    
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
