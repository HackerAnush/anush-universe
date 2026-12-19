
const enterButton = document.getElementById("enter-universe");
const exitButton = document.getElementById("exit-universe");
const universeScreen = document.getElementById("universe-screen");

// OPEN UNIVERSE
if (enterButton && universeScreen) {
    enterButton.addEventListener("click", () => {
        universeScreen.classList.remove("universe-exiting");
        universeScreen.classList.add("active");
        universeScreen.setAttribute("aria-hidden", "false");

        window.dispatchEvent(new Event("universe:enter"));
    });
}

// EXIT UNIVERSE
if (exitButton && universeScreen) {
    exitButton.addEventListener("click", () => {
        universeScreen.classList.add("universe-exiting");

        setTimeout(() => {
            universeScreen.classList.remove("active");
            universeScreen.classList.remove("universe-exiting");
            universeScreen.setAttribute("aria-hidden", "true");
        }, 1000);
    });
}
