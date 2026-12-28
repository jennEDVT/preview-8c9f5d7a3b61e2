document.addEventListener('DOMContentLoaded', function () {
    const label = document.getElementById('cit-interval-label');
    const display = document.getElementById('cit-timer');
    const startBtn = document.getElementById('cit-start-button');
    const pauseBtn = document.getElementById('cit-pause-button');
    const resumeBtn = document.getElementById('cit-resume-button');

    if (!label || !display || !startBtn || !window.ctsIntervals || !window.citTimerData) return;

    const intervals = window.ctsIntervals;
    const chime = new Audio(citTimerData.chimeUrl);
    chime.load();

    let index = 0;
    let timer = null;
    let paused = false;
    let timeLeft = 0;

    function parseTime(timeStr) {
        const [minutes, seconds] = timeStr.split(':').map(num => parseInt(num.trim(), 10));
        return (minutes * 60) + seconds;
    }

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    function runInterval() {
        if (index >= intervals.length) {
            label.textContent = 'Done!';
            display.textContent = '0:00';
            chime.play();
            startBtn.style.display = 'inline-block';
            pauseBtn.style.display = 'none';
            resumeBtn.style.display = 'none';
            return;
        }

        const current = intervals[index];
        const name = Object.keys(current)[0];
        const timeStr = current[name];
        timeLeft = parseTime(timeStr);

        label.textContent = name;
        tick();
    }

    function tick() {
        if (paused) return;

        display.textContent = formatTime(timeLeft);
        if (timeLeft > 0) {
            timeLeft--;
            timer = setTimeout(tick, 1000);
        } else {
            chime.play();
            index++;
            runInterval();
        }
    }

    startBtn.addEventListener('click', function () {
        index = 0;
        paused = false;
        clearTimeout(timer);

        // iOS audio unlock trick
        chime.currentTime = 0;
        chime.volume = 0.01;
        chime.play().then(() => {
            chime.pause();
            chime.currentTime = 0;
            chime.volume = 1;
            runInterval();
        }).catch(() => {
            runInterval();
        });

        startBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
        resumeBtn.style.display = 'none';
    });

    pauseBtn.addEventListener('click', function () {
        paused = true;
        clearTimeout(timer);
        pauseBtn.style.display = 'none';
        resumeBtn.style.display = 'inline-block';
    });

    resumeBtn.addEventListener('click', function () {
        paused = false;
        resumeBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
        tick();
    });
});
