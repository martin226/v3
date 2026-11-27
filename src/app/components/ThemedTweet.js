import { Tweet } from "react-tweet";

// An embedded post, shown as it is.
export default function ThemedTweet({ id }) {
  return (
    <div className="tweet" data-theme="light">
      <Tweet id={id} />
    </div>
  );
}
