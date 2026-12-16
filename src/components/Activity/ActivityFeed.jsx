/**
 * ActivityFeed: project events, newest first.
 * Figma: "Activity" panel on Summary (152:56820): white card, 16px padding; each item has a
 * 34px leading visual (teammate avatar, connector glyph, AppFit mark), text with the key
 * name in primary, and a relative time ("2m") underneath.
 *
 * Props: items (state.activity), limit, now (for stable relative times in tests)
 */
import { Link } from 'react-router';
import { motion } from 'motion/react';
import Avatar from '../Avatar/Avatar';
import Icon from '../Icon/Icon';
import logomark from '../../assets/brand/logomark.svg';
import { timeAgo } from '../../utils/dates';
import { itemVariants, listVariants } from '../../utils/motion';
import './ActivityFeed.css';

const LEADS = {
  connector: () => (
    <span className="activity__lead activity__lead--plain">
      <Icon name="wave-pulse" size={20} />
    </span>
  ),
  welcome: () => (
    <span className="activity__lead activity__lead--brand">
      <img src={logomark} alt="" width="18" height="15" />
    </span>
  ),
  alert: () => (
    <span className="activity__lead activity__lead--alert">
      <Icon name="triangle-exclamation" />
    </span>
  ),
  goal: () => (
    <span className="activity__lead activity__lead--goal">
      <Icon name="bullseye" />
    </span>
  ),
};

/** Highlight `link` inside the text (Figma shows connector names in primary). */
function Text({ item }) {
  if (item.actor) {
    return (
      <>
        <Link to="/settings/team" className="activity__link">
          {item.actor}
        </Link>{' '}
        {item.text}
      </>
    );
  }
  if (item.link && item.text.includes(item.link)) {
    const [before, after] = item.text.split(item.link);
    return (
      <>
        {before}
        <Link to="/connectors" className="activity__link">
          {item.link}
        </Link>
        {after}
      </>
    );
  }
  return item.text;
}

export default function ActivityFeed({ items = [], limit, now }) {
  const shown = limit ? items.slice(0, limit) : items;
  if (!shown.length) return <p className="activity__empty">Nothing has happened yet.</p>;
  return (
    <motion.ul
      className="activity"
      role="list"
      variants={listVariants}
      initial="hidden"
      animate="show"
    >
      {shown.map((item) => {
        const Lead = LEADS[item.type];
        return (
          <motion.li key={item.id} className="activity__item" variants={itemVariants}>
            {Lead ? <Lead /> : <Avatar name={item.actor ?? '?'} size={34} />}
            <div className="activity__body">
              <p className="activity__text">
                <Text item={item} />
              </p>
              <time
                className="activity__time"
                dateTime={item.at}
                title={new Date(item.at).toLocaleString()}
              >
                {timeAgo(item.at, now)}
              </time>
            </div>
          </motion.li>
        );
      })}
    </motion.ul>
  );
}
