# BusyBaby

**English** · [Русский](README.ru.md)

A one-button sleep and awake timer for BUSY Bar. See how long your child has been awake or asleep, and look back at the time of each transition.

| Awake | Asleep |
| :---: | :---: |
| ![Awake timer on the front display](screenshots/awake.png) | ![Sleep timer on the front display](screenshots/asleep.png) |

Built for the [BUSY JS Apps Contest](https://busy.app/pages/js-apps-contest).

## One button, two states

1. Press **Start** to begin tracking **Awake**.
2. Press **Start** when your child falls asleep. The display switches to **Asleep** and starts counting up from zero.
3. Press **Start** when your child wakes up. The display switches back to **Awake**.

The front display stays on the current state and elapsed time. The rear display also shows when the current state started.

## History

Turn the wheel to open the most recent event on the rear display. Keep turning to browse earlier events. Each entry shows the event, its local date and time, and the length of the previous interval when available. Press **OK** to return to the timer.

![Sleep event history on the rear display](screenshots/history.png)

BusyBaby saves the most recent **100 events** on the device. Closing the app leaves the timer counting from the saved start time when you reopen it. The app uses the BUSY Bar's clock and stores its history locally.

## Build and run

Use Node.js 22.12 or later and start the [official BUSY Bar Emulator](https://github.com/busy-app/busybar-emulator).

```sh
npm ci
npm run build
npm run app:install -- --addr 127.0.0.1:8640
npm run app:run -- --addr 127.0.0.1:8640
```

The build produces `dist/io.github.realzel.busybaby.tgz` for installation through the BUSY Bar web interface. The screenshots use simulated events captured in the emulator.
