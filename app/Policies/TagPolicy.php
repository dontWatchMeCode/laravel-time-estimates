<?php

namespace App\Policies;

use App\Models\Tag;
use App\Models\User;

class TagPolicy
{
    /**
     * All authenticated users can view tags.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * All authenticated users can create tags.
     */
    public function create(User $user): bool
    {
        return true;
    }

    /**
     * Only admins, managers, or users with can_change_tags permission can delete tags.
     * The controller handles "tag in use" validation separately.
     */
    public function delete(User $user, Tag $tag): bool
    {
        return $user->canChangeTags();
    }
}
