import axios from "axios";

const followUser = async (userId) => {
  try {
    const token = localStorage.getItem("token");

    const follow = await axios.post(
      `http://localhost:8080/api/user/follow/${userId}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    if (!follow.data.success) {
      alert("Failed to follow user");
      return;
    }

    alert("User followed successfully");

    setTimeout(() => {
      window.location.reload();
    }, 1000);
  } catch (error) {
    console.log(error);

    alert("Failed to follow user");
  }
};

const unfollowUser = async (userId) => {
  try {
    const token = localStorage.getItem("token");
    const unfollow = await axios.post(
      `http://localhost:8080/api/user/unfollow/${userId}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    if (!unfollow.data.success) {
      alert("Failed to unfollow user");
      return;
    }

    alert("User unfollowed successfully");

    setTimeout(() => {
      window.location.reload();
    }, 1000);
  } catch (error) {
    console.log(error);

    alert("Failed to unfollow user");
  }
};

export { followUser, unfollowUser };