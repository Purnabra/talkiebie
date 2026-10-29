import PostCard from './PostCard';
import '../assets/css/PostFeed.css';

export default function PostFeed({ posts, creators, subscribedIds, onSubscribe }) {
    const getCreator = (id) => creators.find((c) => c.id === id);

    if (posts.length === 0) {
        return (
            <div className="feed-empty">
                <div className="feed-empty-icon">📭</div>
                <h3>No posts yet</h3>
                <p>Subscribe to creators on the right to see their posts here.</p>
            </div>
        );
    }

    return (
        <div className="feed"  >

            {posts.map((post) => (
                <PostCard
                    key={post.id}
                    post={post}
                    creator={getCreator(post.creatorId)}
                    isSubscribed={subscribedIds.includes(post.creatorId)}
                    onSubscribe={() => onSubscribe(post.creatorId)}
                />
            ))}
        </div>
    );
}