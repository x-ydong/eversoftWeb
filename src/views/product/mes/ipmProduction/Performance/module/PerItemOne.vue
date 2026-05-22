<template>
  <div class="PerItemOne">
    <!--  -->
    <!-- <img
      :src="UserList.icon ? UserList.icon : Avatar"
      style="width: 1.5rem; height: 100%; margin-right: 0.2rem"
      alt=""
    /> -->
    <el-avatar style="width: 1.5rem; height: 100%; margin-right: 0.2rem" shape="square" size="large" :src="UserList.picture ? UserList.picture : Avatar"></el-avatar>
    <div class="UserInfo">
      <div class="UserName">
        {{ "姓名：" + UserList.name }}
      </div>
      <div class="UserList">
        {{ "工号：" + UserList.workNo }}
      </div>
      <div class="UserList">
        {{
          `职位： ${
            UserList.jobName 
          }`
        }}
      </div>
      <div class="UserList">
        {{ "部门：" + UserList.deptName }}
      </div>
      <div class="UserList">
        {{ `手机号：${UserList.tel ? UserList.tel : ""}` }}
      </div>
    </div>

    <!-- 按钮 -->
    <img
      class="BtnTab"
      src="@/assets/images/performance/Middle/tab.svg"
      @click="HandClick"
      alt=""
    />
  </div>
</template>

<script>
import Avatar from "@/assets/images/avatar.png";

export default {
  props: {
    UserList: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      Avatar: Avatar,
      title: "Hello",
    };
  },
  methods: {
    HandClick() {
      this.$emit("ModuleClick", "人员选择");
    },
  },
};
</script>

<style lang="scss" scoped>
.PerItemOne {
  width: 100%;
  height: 100%;
  padding: 0.2rem;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  position: relative;

  .BtnTab {
    position: absolute;
    width: 0.66rem;
    height: 0.45rem;
    right: 0;
    top: 0.19rem;
    cursor: pointer;
  }

  .UserInfo {
    flex: 1;
    height: 100%;
    display: flex;
    flex-direction: column;

    .UserName {
      font-size: 0.22rem;
      color: #1d2129;
      line-height: 0.8;
      margin-bottom: 0.18rem;
    }

    .UserList {
      font-size: 0.22rem;
      color: #4e5969;
    }
  }
}
</style>
