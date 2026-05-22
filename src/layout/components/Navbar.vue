<template>
  <div class="navbar">
    <hamburger
      id="hamburger-container"
      :is-active="sidebar.opened"
      class="hamburger-container"
      @toggleClick="toggleSideBar"
    />

    <breadcrumb id="breadcrumb-container" class="breadcrumb-container" />

    <div class="right-menu">
      <template v-if="device !== 'mobile'">
        <search id="header-search" class="right-menu-item" />
        <!-- 消息弹窗提示 -->
        <el-tooltip content="消息" effect="dark" placement="bottom">
          <el-button
            icon="el-icon-message-solid"
            class="message right-menu-item"
            style="border: none; fontsize: 22px; position: relative"
            @click="showMessageDrawer"
          >
            <div v-show="messageNum > 0" class="message-num">
              {{ messageNum > 99 ? "99+" : messageNum }}
            </div>
          </el-button>
        </el-tooltip>

        <el-tooltip content="全屏缩放" effect="dark" placement="bottom">
          <screenfull id="screenfull" class="right-menu-item hover-effect" />
        </el-tooltip>

        <el-tooltip content="布局设置" effect="dark" placement="bottom">
          <size-select id="size-select" class="right-menu-item hover-effect" />
        </el-tooltip>
      </template>

      <el-dropdown
        class="avatar-container right-menu-item hover-effect"
        trigger="click"
      >
        <div class="avatar-wrapper">
          <div class="avatar-block">
            <img
              :src="
                user.avatarName
                  ? baseApi + '/avatar/' + user.avatarName
                  : Avatar
              "
              class="user-avatar"
            />
            <span>{{ user.username }}</span>
          </div>

          <i class="el-icon-caret-bottom" />
        </div>
        <el-dropdown-menu slot="dropdown">
          <span style="display: block" @click="show = true">
            <el-dropdown-item> 布局设置 </el-dropdown-item>
          </span>
          <!-- <router-link to="/user/center">
            <el-dropdown-item>
              个人中心
            </el-dropdown-item>
          </router-link> -->
          <span style="display: block" @click="isShowEdite = true">
            <el-dropdown-item> 修改密码 </el-dropdown-item>
          </span>
          <span style="display: block" @click="open">
            <el-dropdown-item divided> 退出登录 </el-dropdown-item>
          </span>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
    <el-dialog
      title="修改密码"
      :visible.sync="isShowEdite"
      width="30%"
      append-to-body
      :before-close="handleClose"
    >
      <el-form ref="passwordForm" :model="password" inline :rules="rules">
        <el-form-item label-width="100px" label="旧密码" prop="old">
          <el-input v-model="password.old" placeholder="旧密码" />
        </el-form-item>
        <el-form-item label-width="100px" label="新密码" prop="new">
          <el-input
            v-model="password.new"
            type="password"
            show-password
            placeholder="新密码"
          />
        </el-form-item>
        <el-form-item label-width="100px" label="重复新密码" prop="repetition">
          <el-input
            v-model="password.repetition"
            type="password"
            show-password
            placeholder="重复新密码"
            @keyup.enter.native="updatePassword(1)"
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="updatePassword(0)">取 消</el-button>
        <el-button type="primary" @click="updatePassword(1)">确 定</el-button>
      </span>
    </el-dialog>
    <!-- 消息弹窗 -->
    <el-drawer
      :visible.sync="messageDrawer.show"
      :with-header="false"
      append-to-body
    >
      <div class="message-container">
        <div class="message-tab">
          <div
            class="notification"
            :class="{ 'current-class': !messageDrawer.currentTab }"
            @click="tabClick(0)"
          >
            通知
          </div>
          <div
            class="todo"
            :class="{ 'current-class': messageDrawer.currentTab }"
            @click="tabClick(1)"
          >
            待办
            <div v-show="message.todo.length > 0" class="todo-tip" />
          </div>
        </div>
        <!-- 通知 -->
        <div
          v-show="!messageDrawer.currentTab"
          class="message-content"
          v-loading="messageDrawer.notice.load"
        >
          <div v-for="(item, idx) in messageDrawer.notice.data" :key="idx">
            <div v-if="item.read" class="readed-item">
              <div class="trumpet">
                <i class="el-icon-chat-dot-round" />
              </div>
              <div class="content">
                <div class="comment">{{ item.body }}</div>
                <div class="date">{{ item.gmtCreate }}</div>
              </div>
            </div>
            <div v-else class="unread-item" @click="singleUnread(item)">
              <div class="trumpet unread-trumpet">
                <i class="el-icon-chat-dot-round" />
              </div>
              <div class="content">
                <div>{{ item.body }}</div>
                <div class="date">{{ item.gmtCreate }}</div>
              </div>
            </div>
          </div>
          <el-button
            v-show="messageDrawer.notice.data.length > 0"
            :loading="messageDrawer.notice.load"
            class="load-more"
            @click="getNotice"
            >{{
              messageDrawer.notice.noMore ? "没有更多了" : "加载更多"
            }}</el-button
          >
        </div>
        <!-- 代办 -->
        <div
          v-show="messageDrawer.currentTab"
          class="todo-content"
          v-loading="messageDrawer.loadMore"
        >
          <div
            v-for="(item, idx) in messageDrawer.todo.data"
            :key="idx"
            class="todo-item"
          >
            <div class="todo-start">{{ item.body }}</div>
            <div class="todo-create-time">{{ item.gmtCreate }}</div>
            <div
              class="todo-state"
              :class="{
                danger: false,
                warning: false,
                doing: item.target === '待审核',
              }"
            >
              {{ item.topic }}
            </div>
          </div>
          <el-button
            v-show="messageDrawer.todo.data.length > 0"
            :loading="messageDrawer.loadMore"
            class="load-more"
            @click="getTodo"
            >{{
              messageDrawer.todo.noMore ? "没有更多了" : "加载更多"
            }}</el-button
          >
        </div>
        <div
          v-show="
            messageDrawer.currentTab
              ? !messageDrawer.todo.data.length
              : !messageDrawer.notice.data.length
          "
          class="empty"
        >
          暂无数据
        </div>
        <!-- 通知操作按钮 -->
        <div
          v-show="
            !messageDrawer.currentTab && messageDrawer.notice.data.length > 0
          "
          class="notification-bts"
        >
          <el-button class="bottom-btn" type="info" @click="handleBottomBtn(0)">
            全部标记为已读
          </el-button>
          <el-button class="bottom-btn" type="info" @click="handleBottomBtn(1)">
            清空消息
          </el-button>
        </div>
        <!-- 代办操作按钮 -->
        <div
          v-show="
            messageDrawer.currentTab && messageDrawer.todo.data.length > 0
          "
          class="todo-btns"
        >
          <el-button class="bottom-btn" type="info" @click="handleBottomBtn(2)">
            清空待办
          </el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import requisitionForm from "@/views/purchase/requisition/AddEditReview";
import purchaseOrderForm from "@/views/purchase/purchaseOrder/AddReviewOrder";
import { mapGetters } from "vuex";
import Breadcrumb from "@/components/Breadcrumb";
import Hamburger from "@/components/Hamburger";
import Doc from "@/components/Doc";
import Screenfull from "@/components/Screenfull";
import SizeSelect from "@/components/SizeSelect";
import Search from "@/components/HeaderSearch";
import Avatar from "@/assets/images/avatar.png";
import { updatePass } from "@/api/system/user";
import { paseTime } from "@/utils";
import {
  cleanNotice,
  cleanTodo,
  readAll,
  readOne,
  getNotice,
  getNonRead,
  getTodo,
  getAllTodo,
  getNoticeNum,
} from "@/api/websocket";

export default {
  components: {
    Breadcrumb,
    Hamburger,
    Screenfull,
    SizeSelect,
    Search,
    Doc
  },
  filters: {
    paseTime,
  },
  data() {
    const validOld = (rule, value, callback) => {
      if (!value.trim()) {
        callback(new Error("旧密码不能为空字符"));
      } else {
        callback();
      }
    };
    const validNew = (rule, value, callback) => {
      const retxtpwd = /^(?=.*[0-9].*)(?=.*[A-Z].*)(?=.*[a-z].*).{6,20}$/;
      if (!value.trim()) {
        callback(new Error("新密码不能为空字符"));
      } else if (value.length < 6) {
        callback(new Error("密码长度不许大于6位"));
      } else if (!retxtpwd.test(value)) {
        callback(new Error("包含数字及大小写字母"));
      } else {
        callback();
      }
    };
    const validRepetition = (rule, value, callback) => {
      if (!value.trim()) {
        callback(new Error("请重复新密码"));
      } else if (value !== this.password.new) {
        callback(new Error("与新密码不一致"));
      } else {
        callback();
      }
    };
    return {
      Avatar: Avatar,
      dialogVisible: false,
      isShowEdite: false,
      oldPassword: "",
      password: {
        old: "",
        new: "",
        repetition: "",
      },
      rules: {
        old: [
          {
            required: true,
            message: "旧密码不能为空",
            trigger: "blur",
          },
          {
            validator: validOld,
            trigger: "blur",
          },
        ],
        new: [
          {
            required: true,
            message: "新密码不能为空",
            trigger: "blur",
          },
          {
            validator: validNew,
            trigger: "blur",
          },
        ],
        repetition: [
          {
            required: true,
            message: "重复新密码",
            trigger: "blur",
          },
          {
            validator: validRepetition,
            trigger: "blur",
          },
        ],
      },
      messageDrawer: {
        show: false,
        currentTab: 0,
        notice: {
          data: [],
          current: 1,
          size: 10,
          load: false,
          noMore: false,
        },
        todo: {
          data: [],
          current: 1,
          size: 10,
          load: false,
          noMore: false,
        },
      },
      messageNum: 0,
      numTimer: null,
    };
  },
  created() {
    this.getNoticeNum();
    this.numTimer = setInterval(() => {
      this.getNoticeNum();
    }, 30000);
  },
  beforeDestroy() {
    clearInterval(this.numTimer);
  },
  mounted() {
    getNonRead();
    getAllTodo();
  },
  computed: {
    ...mapGetters(["sidebar", "device", "user", "baseApi", "message"]),
    show: {
      get() {
        return this.$store.state.settings.showSettings;
      },
      set(val) {
        this.$store.dispatch("settings/changeSetting", {
          key: "showSettings",
          value: val,
        });
      },
    },
  },
  methods: {
    async getNoticeNum() {
      const res = await getNoticeNum();
      if (res.success) {
        this.messageNum = res.data.content;
      }
    },
    toggleSideBar() {
      this.$store.dispatch("app/toggleSideBar");
    },
    open() {
      this.$confirm("确定注销并退出系统吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.logout();
      });
    },
    logout() {
      this.$store.dispatch("LogOut").then(() => {
        this.$router.push({ path: "/login" });
        location.reload();
      });
    },
    // 取消提示
    handleClose() {
      this.$confirm("关闭后数据将会丢失！确认关闭？")
        .then((_) => {
          this.isShowEdite = false;
          this.password.old = "";
          this.password.new = "";
          this.password.repetition = "";
        })
        .catch((_) => {});
    },
    // 修改密码
    updatePassword(flag) {
      if (flag) {
        this.$refs.passwordForm.validate(async (valid) => {
          if (valid) {
            const res = await updatePass({
              newPass: this.password.new,
              oldPass: this.password.old,
            });
            if (res.success) {
              this.isShowEdite = false;
              this.$message({
                message: "修改成功",
                type: "success",
              });
            }
          }
        });
      } else {
        this.password.old = "";
        this.password.new = "";
        this.password.repetition = "";
        this.isShowEdite = false;
      }
    },
    // 点击消息条数图标
    showMessageDrawer() {
      this.messageDrawer.show = true;
      this.tabClick(0);
    },
    // 获取通知
    async getNotice() {
      if (this.messageDrawer.notice.noMore || this.messageDrawer.notice.load)
        return;
      const { current, size } = this.messageDrawer.notice;
      this.messageDrawer.notice.load = true;
      const res = await getNotice({
        current,
        size,
        userId: this.user.id,
      });
      if (res.success) {
        this.messageDrawer.notice.load = false;
        this.messageDrawer.notice.current++;
        if (this.messageDrawer.notice.current > res.data.totalPages)
          this.messageDrawer.notice.noMore = true;
        this.messageDrawer.notice.data = [
          ...this.messageDrawer.notice.data,
          ...res.data.content,
        ];
      }
    },
    // 获取代办
    async getTodo() {
      if (this.messageDrawer.todo.noMore || this.messageDrawer.todo.load)
        return;
      const { current, size } = this.messageDrawer.todo;
      this.messageDrawer.todo.load = true;
      const res = await getTodo({
        current,
        size,
        userId: this.user.id,
      });
      if (res.success) {
        this.messageDrawer.todo.load = false;
        this.messageDrawer.todo.current++;
        if (this.messageDrawer.todo.current > res.data.totalPages)
          this.messageDrawer.todo.noMore = true;
        this.messageDrawer.todo.data = [
          ...this.messageDrawer.todo.data,
          ...res.data.content,
        ];
      }
    },
    // 点击单个未读消息
    async singleUnread(item) {
      const res = await readOne(this.user.id, item.id);
      if (res.success) {
        getNonRead();
        this.tabClick(0);
        /* 查看对应的单据 */
        if (item.documentId) {
          this.messageDrawer.show = false;
          if (item.documentName == "请购单") {
            let query = {id: item.documentId};
            const route = this.$store.state.tagsView.visitedViews.find(
              (item) => item.name == 'RequisitionReceipt'
            );
            if(route){
              if (route.title.indexOf('编辑') !== -1) {
                this.$confirm("已打开的单据正在编辑中，是否放弃保存？", "提示", {
                  confirmButtonText: "确定",
                  cancelButtonText: "取消",
                  type: "warning",
                })
                  .then(() => {
                    this.$store
                      .dispatch("tagsView/delView", route)
                      .then(({ visitedViews }) => {
                        this.$router.push({ name: "RequisitionReceipt", query });
                      });
                  }) .catch(() => {
                    //取消就跳转到已经打开的单据
                    this.$router.push(route);
                  });
              }else{
                this.$store
                  .dispatch("tagsView/delView", route)
                  .then(({ visitedViews }) => {
                    this.$router.push({ name: "RequisitionReceipt", query });
                  });
              }
            }else{
              this.$router.push({ name: "RequisitionReceipt", query });
            }
            // this.$layer.iframe({
            //   content: {
            //     content: requisitionForm,
            //     parent: this,
            //     data: {
            //       dataId: item.documentId,
            //     },
            //   },
            //   area: defaultWindowSize(),
            //   title: "查看请购单",
            //   shade: true,
            //   shadeClose: false,
            //   offset: iframeLocation(),
            //   maxmin: true, // 开启最大化最小化
            //   resize: true, // 允许拉伸
            //   backgroundColor: "#eee",
            // });
          } else if (item.documentName == "采购单") {
            let query = {id: item.documentId};
            const route = this.$store.state.tagsView.visitedViews.find(
              (item) => item.name == 'PurchaseOrderReceipt'
            );
            if(route){
              if (route.title.indexOf('编辑') !== -1) {
                this.$confirm("已打开的单据正在编辑中，是否放弃保存？", "提示", {
                  confirmButtonText: "确定",
                  cancelButtonText: "取消",
                  type: "warning",
                })
                  .then(() => {
                    this.$store
                      .dispatch("tagsView/delView", route)
                      .then(({ visitedViews }) => {
                        this.$router.push({ name: "PurchaseOrderReceipt", query });
                      });
                  }) .catch(() => {
                    //取消就跳转到已经打开的单据
                    this.$router.push(route);
                  });
              }else{
                this.$store
                  .dispatch("tagsView/delView", route)
                  .then(({ visitedViews }) => {
                    this.$router.push({ name: "PurchaseOrderReceipt", query });
                  });
              }
            }else{
              this.$router.push({ name: "PurchaseOrderReceipt", query });
            }
            //采购单
            // this.$layer.iframe({
            //   content: {
            //     content: purchaseOrderForm,
            //     parent: this,
            //     data: {
            //       dataId: item.documentId,
            //     },
            //   },
            //   area: defaultWindowSize(),
            //   title: "查看采购单",
            //   shade: true,
            //   shadeClose: false,
            //   offset: iframeLocation(),
            //   maxmin: true, // 开启最大化最小化
            //   resize: true, // 允许拉伸
            //   backgroundColor: "#eee",
            // });
          } else {
            return;
          }
        }
      }
    },
    // 切换tab
    tabClick(type) {
      this.messageDrawer.currentTab = type;
      if (!type) {
        // 请求通知消息
        this.messageDrawer.notice.noMore = false;
        this.messageDrawer.notice.data = [];
        this.messageDrawer.notice.current = 1;
        this.getNotice();
      } else {
        this.messageDrawer.todo.data = [];
        this.messageDrawer.todo.noMore = false;
        this.messageDrawer.todo.current = 1;
        this.getTodo();
      }
    },
    // 底部按钮操作
    async handleBottomBtn(type) {
      if (type === 1) {
        // 清空通知
        this.$confirm("此操作将永久删除消息, 是否继续?", "温馨提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(async () => {
            const res = await cleanNotice(this.user.id);
            if (res.success) {
              getNonRead();
              this.tabClick(0);
              this.$message({
                type: "success",
                message: "操作成功",
              });
            }
          })
          .catch(() => {});
      } else if (type === 0) {
        // 全部标记为已读
        const ids = this.messageDrawer.notice.data
          .filter((item) => !item.read)
          .map((item) => item.id);
        const res = await readAll(this.user.id, ids);
        if (res.success) {
          this.tabClick(0);
          getNonRead();
          this.$message({
            type: "success",
            message: "操作成功",
          });
        }
      } else {
        // 清空待办
        this.$confirm("此操作将永久删除待办消息, 是否继续?", "温馨提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(async () => {
            const res = await cleanTodo(this.user.id);
            if (res.success) {
              getAllTodo();
              this.tabClick(1);
              this.$message({
                type: "success",
                message: "操作成功",
              });
            }
          })
          .catch(() => {});
      }
      setTimeout(() => {
        this.getNoticeNum();
      }, 1000);
    },
  },
};
</script>

<style lang="scss" scoped>
@keyframes fade {
  from {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
  to {
    opacity: 1;
  }
}
@-webkit-keyframes fade {
  from {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
  to {
    opacity: 1;
  }
}

.navbar {
  height: 50px;
  overflow: hidden;
  position: relative;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);

  .hamburger-container {
    line-height: 46px;
    height: 100%;
    float: left;
    cursor: pointer;
    transition: background 0.3s;
    -webkit-tap-highlight-color: transparent;

    &:hover {
      background: rgba(0, 0, 0, 0.025);
    }
  }

  .breadcrumb-container {
    float: left;
  }

  .errLog-container {
    display: inline-block;
    vertical-align: top;
  }

  .right-menu {
    float: right;
    height: 100%;
    line-height: 50px;

    &:focus {
      outline: none;
    }

    .message {
      position: relative;
      .message-num {
        position: absolute;
        left: 19px;
        top: 7px;
        padding: 0 4px 2px 4px;
        background-color: #ff4949;
        color: #fff;
        border-radius: 10px;
        font-size: 12px;
        animation: fade 600ms infinite;
        -webkit-animation: fade 600ms infinite;
      }
      &:hover {
        background: rgba(0, 0, 0, 0.025);
      }
    }
    .right-menu-item {
      display: inline-block;
      padding: 0 8px;
      height: 100%;
      font-size: 18px;
      color: #5a5e66;
      vertical-align: text-bottom;

      &.hover-effect {
        cursor: pointer;
        transition: background 0.3s;

        &:hover {
          background: rgba(0, 0, 0, 0.025);
        }
      }
    }

    .avatar-container {
      margin-right: 30px;

      .avatar-wrapper {
        // margin-top: 5px;
        position: relative;
        .avatar-block {
          display: flex;
          align-items: center;
          .user-avatar {
            cursor: pointer;
            width: 40px;
            height: 40px;
            border-radius: 10px;
          }
          span:last-child {
            padding-left: 10px;
            font-size: 14px;
          }
        }

        .el-icon-caret-bottom {
          cursor: pointer;
          position: absolute;
          right: -20px;
          top: 25px;
          font-size: 12px;
        }
      }
    }
  }
}
</style>
<style lang='scss'>
.el-drawer__wrapper {
  .el-drawer__body {
    height: 100%;
    .message-container {
      position: relative;
      height: 100%;
      padding-bottom: calc(32px + 10px);
      .message-tab {
        height: 60px;
        display: flex;
        justify-content: space-around;
        align-items: center;
        .notification,
        .todo {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 15px 42px;
          color: #595959;
          cursor: pointer;
          font-size: 20px;
          .todo-tip {
            position: absolute;
            right: 31px;
            top: 12px;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background-color: red;
          }
          &.current-class {
            border-bottom: 2px solid #2d8cf0;
            color: #2d8cf0;
            font-weight: bold;
          }
        }
      }
      .message-content {
        padding-top: 10px;
        overflow-y: scroll;
        height: calc(100% - 90px);
        .readed-item,
        .unread-item {
          border-bottom: 1px solid #ccc;
          display: flex;
          align-items: center;
          padding: 10px;
          cursor: pointer;
          &:hover {
            background-color: #f2f2f2;
          }
          .trumpet {
            flex-shrink: 0;
            width: 40px;
            height: 40px;
            text-align: center;
            line-height: 40px;
            color: #fff;
            font-size: 24px;
            border-radius: 50%;
            background-color: #ccc;
          }
          .unread-trumpet {
            background-color: red;
          }
          .avatar {
            width: 40px;
            height: 40px;
            border: 1px solid #ccc;
            flex-shrink: 0;
          }
          .content {
            padding-left: 10px;
            div:first-child {
              padding-bottom: 4px;
            }
            .comment {
              padding-bottom: 6px;
            }
            .date,
            .comment {
              color: #999999;
              font-size: 14px;
            }
          }
        }
        .load-more {
          padding: 10px;
          width: 100%;
          border: none;
          background-color: transparent;
          text-align: center;
          cursor: pointer;
        }
      }
      .todo-content {
        overflow-y: scroll;
        height: calc(100% - 90px);
        .todo-item {
          position: relative;
          padding: 10px 20px;
          border-bottom: 1px solid #d3d3d3;
          .todo-name {
            width: calc(100% - 87px);
            padding: 10px 0;
          }
          .todo-start {
            padding-right: 70px;
            margin-bottom: 10px;
            font-size: 14px;
            color: #9c9898;
          }
          .todo-create-time {
            color: #797979;
          }
          .todo-state {
            position: absolute;
            right: 22px;
            top: 11px;
            height: 20px;
            text-align: center;
            line-height: 20px;
            border: 1px solid #ccc;
            padding: 0 10px;
            border-radius: 3px;
            font-size: 12px;
            color: #827676;
            &.danger {
              color: rgb(231, 12, 12);
              background-color: #f3e7e7;
              border: 1px solid #f9cfcf;
            }
            &.warning {
              color: #e69111f8;
              background-color: #fdfad7;
              border: 1px solid #f9ea68;
            }
            &.doing {
              color: #1598bff8;
              background-color: #ebfffe;
              border: 1px solid #75c5c7;
            }
          }
        }
        .load-more {
          padding: 10px;
          width: 100%;
          border: none;
          background-color: transparent;
          text-align: center;
          cursor: pointer;
        }
      }
      .empty {
        height: 70px;
        line-height: 70px;
        text-align: center;
        color: #78797b;
      }
      .notification-bts {
        position: absolute;
        left: 50%;
        bottom: 10px;
        transform: translateX(-50%);
        width: 80%;
        display: flex;
        align-items: center;
        padding: 0 10px;
        justify-content: space-between;
        .bottom-btn {
          background-color: transparent;
          color: #777777;
          border: none;
          font-size: 14px;
          box-shadow: 2px 2px 0px 3px #f3f1f1;
          &:hover {
            background-color: #f2f2f2;
          }
        }
        .bottom-btn:last-child {
          width: 128px;
        }
      }
      .todo-btns {
        position: absolute;
        left: 50%;
        bottom: 10px;
        transform: translateX(-50%);
        width: 80%;
        display: flex;
        align-items: center;
        background-color: #fff;
        .bottom-btn {
          background-color: transparent;
          color: #777777;
          border: none;
          font-size: 14px;
          width: 100%;
          box-shadow: 2px 2px 0px 3px #f3f1f1;
          &:hover {
            background-color: #f2f2f2;
          }
        }
      }
    }
  }
}
</style>
