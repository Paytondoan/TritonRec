const zoomVideos = [
  {
    id: "court-video",
    zooms: [
      { start: 0.2, end: 2.1, spot: "5% 100%", scale: 1.4 },   
    ],
  },
  {
    id: "fav-video",
    zooms: [
      { start: 0.2,  end: 1.35, spot: "84% 70%", scale: 1.8 }, 
      { start: 13.2, end: 15.1, spot: "82% 5%",  scale: 1.8 }, 
    ],
  },
];

zoomVideos.forEach(function (item) {
  const vid = document.getElementById(item.id);
  if (!vid) return;   

  function checkTime() {
    const t = vid.currentTime;
    const active = item.zooms.find((z) => t >= z.start && t < z.end);

    if (active) {
      vid.style.transformOrigin = active.spot;
      vid.style.transform = `scale(${active.scale})`;
    } else {
      vid.style.transform = "scale(1)";   
    }

    requestAnimationFrame(checkTime);
  }

  checkTime();
});


const cursor = document.querySelector(".cursor");
const cursorImg = cursor.querySelector("img");
const hoverTargets = "a, button, .prototype, .video-zoom, .proto-img";


document.addEventListener("mousemove", (e) => {
  cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});


document.addEventListener("mouseover", (e) => {
  if (e.target.closest(hoverTargets)) {
    cursorImg.src = "cursor-teal.png";
  } else {
    cursorImg.src = "cursor-pink.png";
  }
});


document.addEventListener("mouseleave", () => (cursor.style.opacity = 0));
document.addEventListener("mouseenter", () => (cursor.style.opacity = 1));


const sections = Array.from(document.querySelectorAll(".snap"));
const DURATION = 900;        
let canScroll = true;
let lastWheel = 0;


function currentIndex() {
  let closest = 0;
  sections.forEach((s, i) => {
    if (Math.abs(s.offsetTop - window.scrollY) <
        Math.abs(sections[closest].offsetTop - window.scrollY)) {
      closest = i;
    }
  });
  return closest;
}


function goTo(index) {
  index = Math.max(0, Math.min(sections.length - 1, index));
  const start = window.scrollY;
  const end = sections[index].offsetTop;
  const distance = end - start;
  let startTime = null;

  function step(time) {
    if (!startTime) startTime = time;
    const p = Math.min((time - startTime) / DURATION, 1);
    const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    window.scrollTo(0, start + distance * ease);

    if (p < 1) {
      requestAnimationFrame(step);
    } else {
      unlockWhenQuiet();
    }
  }
  requestAnimationFrame(step);
}


function unlockWhenQuiet() {
  if (performance.now() - lastWheel > 200) {
    canScroll = true;
  } else {
    setTimeout(unlockWhenQuiet, 50);
  }
}

window.addEventListener("wheel", (e) => {
  e.preventDefault();
  lastWheel = performance.now();
  if (!canScroll || Math.abs(e.deltaY) < 5) return;

  canScroll = false;
  goTo(currentIndex() + (e.deltaY > 0 ? 1 : -1));
}, { passive: false });


window.addEventListener("keydown", (e) => {
  const down = ["ArrowDown", "PageDown", " "];
  const up = ["ArrowUp", "PageUp"];
  if (![...down, ...up].includes(e.key) || !canScroll) return;

  e.preventDefault();
  canScroll = false;
  lastWheel = performance.now();
  goTo(currentIndex() + (down.includes(e.key) ? 1 : -1));
});