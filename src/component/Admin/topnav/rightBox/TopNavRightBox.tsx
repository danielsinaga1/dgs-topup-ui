
import ThemeBox from "./themeBox/ThemeBox";
import LangBox from "./langBox/LangBox";
import Profile from "./profile/Profile";
import NotificationBell from "./notificationBell/NotificationBell";

import classes from "./TopNavRightBox.module.scss";

function TopNavRightBox() {
  return (
    <div className={classes.topNavBox_right}>
      <div className={classes.wrapper}>
        <LangBox />
        <ThemeBox />
        <NotificationBell />
      </div>
      <Profile />
    </div>
  );
}

export default TopNavRightBox;
