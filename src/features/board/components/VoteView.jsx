"use client";

import { ScheduleVoteForm } from "./forms/ScheduleVoteForm";
import { RestaurantVoteForm } from "./forms/RestaurantVoteForm";
import { GeneralVoteForm } from "./forms/GeneralVoteForm";
import { CarDispatchVoteForm } from "./forms/CarDispatchVoteForm";

export function VoteView({ post, index, isAdminMode, onDelete, onCloseVote }) {
    // Determine which form to render based on post.category
    const category = post.category || "general";
    
    switch (category) {
        case "schedule":
            return <ScheduleVoteForm post={post} index={index} isAdminMode={isAdminMode} onDelete={onDelete} onCloseVote={onCloseVote} />;
        case "restaurant":
            return <RestaurantVoteForm post={post} isAdminMode={isAdminMode} onDelete={onDelete} onCloseVote={onCloseVote} />;
        case "car_dispatch":
            return <CarDispatchVoteForm post={post} isAdminMode={isAdminMode} onDelete={onDelete} onCloseVote={onCloseVote} />;
        case "general":
        default:
            return <GeneralVoteForm post={post} isAdminMode={isAdminMode} onDelete={onDelete} onCloseVote={onCloseVote} />;
    }
}
