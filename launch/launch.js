// The launch page's two controls: the wait after so many minutes, and copying a command. Without this script the page can still be read whole.
const waits = [...document.querySelectorAll(".wait input")];
const views = [...document.querySelectorAll(".wait .stack img")];
const show = () => views.forEach((img, i) => {
  img.classList.toggle("on", waits[i].checked);
  img.setAttribute("aria-hidden", String(!waits[i].checked)); // they lie over each other: only the one in sight is there to be read
});
waits.forEach((w) => w.addEventListener("change", show));
show();

const copied = document.getElementById("copied");
for (const button of document.querySelectorAll(".cmd button")) {
  button.setAttribute("aria-label", `Copy: ${button.previousElementSibling.textContent}`);
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.previousElementSibling.textContent);
      copied.textContent = "Copied. Paste it into a terminal.";
    } catch {
      copied.textContent = "The browser did not allow copying. Select the command and copy it by hand.";
    }
  });
}
