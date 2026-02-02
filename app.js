// State
let eventTime = null;
let spinnerState = {
    hour: 12,
    minute: 0,
    ampm: 'AM'
};
let clockMode = 'hour'; // 'hour' or 'minute'

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeClock();
    initializeSpinners();
    setupEventListeners();
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
    // Initialize clock hands at 12:00
    updateClockHands(12, 0);
    // Initialize AM/PM buttons
    updateAMPMButtons();
    // Initialize clock mode display
    updateClockModeDisplay();
});

// Clock Initialization
function initializeClock() {
    const svg = document.getElementById('clockSvg');
    const markers = svg.querySelector('.hour-markers');

    // Create minute markers (60 small ticks)
    for (let i = 0; i < 60; i++) {
        const angle = (i * 6 - 90) * (Math.PI / 180); // 6 degrees per minute

        // Skip positions where hour markers will be (every 5 minutes)
        const isHourMarker = i % 5 === 0;

        if (!isHourMarker) {
            const x1 = 200 + Math.cos(angle) * 180;
            const y1 = 200 + Math.sin(angle) * 180;
            const x2 = 200 + Math.cos(angle) * 190;
            const y2 = 200 + Math.sin(angle) * 190;

            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', x1);
            line.setAttribute('y1', y1);
            line.setAttribute('x2', x2);
            line.setAttribute('y2', y2);
            line.setAttribute('class', 'minute-marker');
            markers.appendChild(line);
        }
    }

    // Create hour markers and numbers
    for (let i = 1; i <= 12; i++) {
        const angle = (i * 30 - 90) * (Math.PI / 180);
        const x1 = 200 + Math.cos(angle) * 170;
        const y1 = 200 + Math.sin(angle) * 170;
        const x2 = 200 + Math.cos(angle) * 190;
        const y2 = 200 + Math.sin(angle) * 190;

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('y1', y1);
        line.setAttribute('x2', x2);
        line.setAttribute('y2', y2);
        markers.appendChild(line);

        // Add numbers
        const textX = 200 + Math.cos(angle) * 145;
        const textY = 200 + Math.sin(angle) * 145;
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', textX);
        text.setAttribute('y', textY);
        text.textContent = i;
        markers.appendChild(text);
    }
}

// Initialize Digital Spinners
function initializeSpinners() {
    // Hours (1-12) - create multiple copies for infinite scroll
    const hourItems = document.getElementById('hourItems');
    // Add 3 sets before and after for smooth infinite scrolling
    for (let copy = 0; copy < 5; copy++) {
        for (let i = 1; i <= 12; i++) {
            const item = document.createElement('div');
            item.className = 'spinner-item';
            item.textContent = i;
            item.dataset.value = i;
            hourItems.appendChild(item);
        }
    }

    // Minutes (00-59) - create multiple copies
    const minuteItems = document.getElementById('minuteItems');
    for (let copy = 0; copy < 5; copy++) {
        for (let i = 0; i < 60; i++) {
            const item = document.createElement('div');
            item.className = 'spinner-item';
            item.textContent = i.toString().padStart(2, '0');
            item.dataset.value = i;
            minuteItems.appendChild(item);
        }
    }

    // AM/PM - create multiple copies
    const ampmItems = document.getElementById('ampmItems');
    for (let copy = 0; copy < 5; copy++) {
        ['AM', 'PM'].forEach(period => {
            const item = document.createElement('div');
            item.className = 'spinner-item';
            item.textContent = period;
            item.dataset.value = period;
            ampmItems.appendChild(item);
        });
    }

    // Set initial positions
    updateSpinnerPosition('hour', 12);
    updateSpinnerPosition('minute', 0);
    updateSpinnerPosition('ampm', 'AM');

    // Add touch/drag handlers
    setupSpinnerHandlers('hourSpinner', 'hour', 12);
    setupSpinnerHandlers('minuteSpinner', 'minute', 60);
    setupSpinnerHandlers('ampmSpinner', 'ampm', 2);
}

// Setup spinner drag/touch handlers
function setupSpinnerHandlers(spinnerId, type, itemCount) {
    const spinner = document.getElementById(spinnerId);
    const items = spinner.querySelector('.spinner-items');
    let startY = 0;
    let currentY = 0;
    let isDragging = false;
    let startTransform = 0;
    const itemHeight = 60;
    const totalCopies = 5; // We created 5 copies of each set

    const onStart = (e) => {
        isDragging = true;
        startY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;
        const transform = items.style.transform;
        startTransform = transform ? parseFloat(transform.replace('translateY(', '').replace('px)', '')) : 0;
        items.style.transition = 'none';
    };

    const onMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        currentY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;
        const deltaY = currentY - startY;
        const newTransform = startTransform + deltaY;
        items.style.transform = `translateY(${newTransform}px)`;
    };

    const onEnd = () => {
        if (!isDragging) return;
        isDragging = false;
        items.style.transition = 'transform 0.3s ease-out';

        // Snap to nearest item
        const transform = items.style.transform;
        const currentTransform = transform ? parseFloat(transform.replace('translateY(', '').replace('px)', '')) : 0;
        let snapIndex = Math.round(-currentTransform / itemHeight);

        // Handle infinite scrolling - wrap to middle set
        const setSize = itemCount;
        const middleSetStart = setSize * 2; // Start of middle (3rd) set

        // Wrap index to middle set
        let valueIndex = ((snapIndex % setSize) + setSize) % setSize;
        snapIndex = middleSetStart + valueIndex;

        // Get value based on type
        const allItems = items.querySelectorAll('.spinner-item');
        const validIndex = Math.max(0, Math.min(snapIndex, allItems.length - 1));
        const selectedValue = type === 'ampm' ? allItems[validIndex].dataset.value : parseInt(allItems[validIndex].dataset.value);

        spinnerState[type] = selectedValue;
        updateSpinnerPosition(type, selectedValue);
        updateEventTimeFromSpinners();
    };

    // Mouse events
    spinner.addEventListener('mousedown', onStart);
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);

    // Touch events
    spinner.addEventListener('touchstart', onStart, { passive: false });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);
}

// Update spinner position to show selected value
function updateSpinnerPosition(type, value) {
    const spinnerId = type + 'Items';
    const items = document.getElementById(spinnerId);
    const allItems = items.querySelectorAll('.spinner-item');

    // Find the value in the middle set (3rd set, index 2 of 5 copies)
    let targetIndex = -1;
    const itemsPerSet = type === 'hour' ? 12 : (type === 'minute' ? 60 : 2);
    const middleSetStart = itemsPerSet * 2; // 3rd set

    allItems.forEach((item, i) => {
        item.classList.remove('selected');
    });

    // Find the matching value in the middle set
    for (let i = middleSetStart; i < middleSetStart + itemsPerSet; i++) {
        const item = allItems[i];
        let matches = false;

        if (type === 'ampm') {
            matches = item.dataset.value === value;
        } else {
            matches = parseInt(item.dataset.value) === value;
        }

        if (matches) {
            targetIndex = i;
            item.classList.add('selected');
            break;
        }
    }

    if (targetIndex === -1) targetIndex = middleSetStart;

    // Center the selected item
    const itemHeight = 60;
    const offset = -(targetIndex * itemHeight) + 70; // 70px to center in viewport
    items.style.transform = `translateY(${offset}px)`;
}

// Setup Event Listeners
function setupEventListeners() {
    // Toggle buttons
    document.getElementById('showAnalog').addEventListener('click', () => {
        document.getElementById('analogClock').style.display = 'block';
        document.getElementById('digitalSpinners').style.display = 'none';
        document.getElementById('showAnalog').classList.add('active');
        document.getElementById('showDigital').classList.remove('active');
    });

    document.getElementById('showDigital').addEventListener('click', () => {
        document.getElementById('analogClock').style.display = 'none';
        document.getElementById('digitalSpinners').style.display = 'flex';
        document.getElementById('showDigital').classList.add('active');
        document.getElementById('showAnalog').classList.remove('active');
    });

    // AM/PM buttons for analog clock
    document.getElementById('amBtn').addEventListener('click', () => {
        spinnerState.ampm = 'AM';
        updateAMPMButtons();
        if (spinnerState.hour) {
            updateEventTimeFromState();
        }
    });

    document.getElementById('pmBtn').addEventListener('click', () => {
        spinnerState.ampm = 'PM';
        updateAMPMButtons();
        if (spinnerState.hour) {
            updateEventTimeFromState();
        }
    });

    // Clock touch/click with drag support
    const clockSvg = document.getElementById('clockSvg');
    let isDraggingClock = false;

    const handleClockInteraction = (e) => {
        e.preventDefault();
        const svg = clockSvg;
        const rect = svg.getBoundingClientRect();

        let clientX, clientY;
        if (e.type.includes('touch')) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }

        // Calculate position relative to center of the SVG
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const x = clientX - centerX;
        const y = clientY - centerY;

        // Calculate angle in degrees (0° = 12 o'clock at top)
        let angleRad = Math.atan2(x, -y);
        let angleDeg = angleRad * (180 / Math.PI);
        if (angleDeg < 0) angleDeg += 360;

        if (clockMode === 'hour') {
            // Setting hour - round to nearest hour (30-degree segments)
            let hours = Math.round(angleDeg / 30);
            if (hours === 0) hours = 12;
            if (hours > 12) hours = 12;

            // Keep current minutes
            setTimeFromAnalog(hours, spinnerState.minute);
        } else {
            // Setting minutes - divide circle into 60 segments
            let minutes = Math.round((angleDeg / 360) * 60);
            if (minutes === 60) minutes = 0;

            // Keep current hour
            setTimeFromAnalog(spinnerState.hour, minutes);
        }

        updateClockModeDisplay();
    };

    const onClockStart = (e) => {
        isDraggingClock = true;
        handleClockInteraction(e);
    };

    const onClockMove = (e) => {
        if (!isDraggingClock) return;
        handleClockInteraction(e);
    };

    const onClockEnd = () => {
        isDraggingClock = false;
        // Switch mode after releasing
        clockMode = clockMode === 'hour' ? 'minute' : 'hour';
        updateClockModeDisplay();
    };

    // Mouse events
    clockSvg.addEventListener('mousedown', onClockStart);
    document.addEventListener('mousemove', onClockMove);
    document.addEventListener('mouseup', onClockEnd);

    // Touch events
    clockSvg.addEventListener('touchstart', onClockStart, { passive: false });
    document.addEventListener('touchmove', onClockMove, { passive: false });
    document.addEventListener('touchend', onClockEnd);
}

// Set time from analog clock
function setTimeFromAnalog(hours, minutes) {
    // Update spinner state
    spinnerState.hour = hours;
    spinnerState.minute = minutes;

    // Update clock hands
    updateClockHands(hours, minutes);

    // Update event time
    updateEventTimeFromState();
}

// Update event time from spinners
function updateEventTimeFromSpinners() {
    const { hour, minute } = spinnerState;

    // Update clock hands
    updateClockHands(hour, minute);

    // Update AM/PM buttons to match spinner state
    updateAMPMButtons();

    // Update event time
    updateEventTimeFromState();
}

// Update event time from current spinner state
function updateEventTimeFromState() {
    const { hour, minute, ampm } = spinnerState;

    if (!hour) return;

    const now = new Date();

    // Calculate actual event time (convert to 24-hour format)
    let eventHours = hour;
    if (ampm === 'PM' && hour !== 12) {
        eventHours = hour + 12;
    } else if (ampm === 'AM' && hour === 12) {
        eventHours = 0;
    }

    const today = new Date();
    eventTime = new Date(today.getFullYear(), today.getMonth(), today.getDate(), eventHours, minute);

    // If event time is in the past, assume next day
    if (eventTime < now) {
        eventTime.setDate(eventTime.getDate() + 1);
    }

    updateEventTimeDisplay();
    updateTimeUntil();
}

// Update clock hands
function updateClockHands(hours, minutes) {
    const hourHand = document.getElementById('hourHand');
    const minuteHand = document.getElementById('minuteHand');

    if (!hourHand || !minuteHand) return;

    // Calculate angles (0° = 12 o'clock, pointing up)
    const hourAngle = ((hours % 12) * 30) + (minutes * 0.5);
    const minuteAngle = minutes * 6;

    // Apply rotation transform (note: SVG uses spaces, not commas)
    hourHand.setAttribute('transform', `rotate(${hourAngle} 200 200)`);
    minuteHand.setAttribute('transform', `rotate(${minuteAngle} 200 200)`);
}

// Update AM/PM button states
function updateAMPMButtons() {
    const amBtn = document.getElementById('amBtn');
    const pmBtn = document.getElementById('pmBtn');

    if (!amBtn || !pmBtn) return;

    if (spinnerState.ampm === 'AM') {
        amBtn.classList.add('active');
        pmBtn.classList.remove('active');
    } else {
        pmBtn.classList.add('active');
        amBtn.classList.remove('active');
    }
}

// Update clock mode display
function updateClockModeDisplay() {
    const instruction = document.querySelector('.instruction');
    if (!instruction) return;

    if (clockMode === 'hour') {
        instruction.textContent = 'Click/drag to set HOUR';
        instruction.style.color = '#667eea';
        instruction.style.fontWeight = 'bold';
    } else {
        instruction.textContent = 'Click/drag to set MINUTE';
        instruction.style.color = '#764ba2';
        instruction.style.fontWeight = 'bold';
    }
}

// Update current time display
function updateCurrentTime() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;

    document.getElementById('currentTime').textContent =
        `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;

    // Update time until if event time is set
    if (eventTime) {
        updateTimeUntil();
    }
}

// Update event time display
function updateEventTimeDisplay() {
    if (!eventTime) {
        document.getElementById('eventTime').textContent = '--:--';
        return;
    }

    const hours = eventTime.getHours();
    const minutes = eventTime.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;

    document.getElementById('eventTime').textContent =
        `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

// Update time until countdown
function updateTimeUntil() {
    if (!eventTime) {
        document.getElementById('timeUntil').innerHTML =
            '<span class="countdown-number">--</span><span class="countdown-label">hours</span><span class="countdown-number">--</span><span class="countdown-label">minutes</span>';
        return;
    }

    const now = new Date();
    const diff = eventTime - now;

    if (diff < 0) {
        // Event has passed
        document.getElementById('timeUntil').innerHTML =
            '<span class="countdown-number">0</span><span class="countdown-label">hours</span><span class="countdown-number">0</span><span class="countdown-label">minutes</span>';
        return;
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    document.getElementById('timeUntil').innerHTML =
        `<span class="countdown-number">${hours}</span><span class="countdown-label">hour${hours !== 1 ? 's' : ''}</span><span class="countdown-number">${minutes}</span><span class="countdown-label">minute${minutes !== 1 ? 's' : ''}</span>`;
}

// Register Service Worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js')
        .then(reg => console.log('Service Worker registered'))
        .catch(err => console.log('Service Worker registration failed', err));
}
