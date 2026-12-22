# StudyMate

Open `index.html` in Edge or Chrome. Keep the HTML, CSS, SVG and JavaScript files together. No server or installation is required.

Select **Dữ liệu cá nhân** to use a separate personal workspace. Add courses under **Môn học**, enter assignments under **Bài tập** and add available periods under **Giờ rảnh**. Select a session in **Lịch học** to record actual minutes or update the remaining estimate. The schedule is recalculated automatically.

The app stores data in the current browser using localStorage. Clearing browser data, moving the app or switching browsers may make records unavailable. There is no cloud sync.

The planner considers deadlines in order. When demand exceeds capacity it defers the longest task, using priority and difficulty to break ties. It then schedules deferred work in any remaining time before its deadline. Tasks can be split across slots.

Optional developer check with Node.js from this directory

```sh
node benchmark/check.js
```

The check compares the planner with earliest deadline first. Overdue counts unfinished tasks with insufficient scheduled time by their deadline. Conflicts count overlapping pairs of output sessions. These are projections for synthetic inputs.
