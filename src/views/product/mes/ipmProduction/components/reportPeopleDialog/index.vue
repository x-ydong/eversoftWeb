<template>
  <el-dialog
    :close-on-click-modal="false"
    class="reportPeopleDialog"
    append-to-body
    :visible.sync="show"
    width="600px"
    top="12vh"
  >
    <div slot="title" class="title">到岗人员选择</div>

    <el-input
      v-model="queryParams.blurry"
      placeholder="请输入搜索内容"
      clearable
      prefix-icon="el-icon-search"
      style="width: 200px; margin-bottom: 10px"
      @input="queryReportWorkUser"
    />
    <div class="peopleList">
      <div v-if="peoples.length === 0" class="note">暂无数据</div>
      <div
        @click="selectPeople(item)"
        v-for="(item, index) in peoples"
        :key="index"
        :class="item.checked ? 'peoples_item activeItem' : 'peoples_item'"
      >
        <div>{{ item.username }}</div>
        <i v-if="!item.checked" class="el-icon-plus" />
        <i v-else />
        <!-- <i v-if="item.checked" class="el-icon-check" /> -->
      </div>
    </div>
    <div class="activePeople">
      <div class="list_note">
        <div class="left">已选择的人员列表</div>
        <div class="right">
          <el-button
            size="mini"
            type="primary"
            icon="el-icon-delete"
            @click="clearList"
            >清空</el-button
          >
        </div>
      </div>
      <div class="list_table">
        <div class="list">
          <div v-for="(ele, idx) in activePeoples" :key="idx" class="list-item">
            <div>{{ idx + 1 }}.{{ ele.username }}</div>
            <el-button @click="delPeople(ele)">移除</el-button>
          </div>
        </div>
      </div>
    </div>
    <div class="footer">
      <el-button type="primary" :loading="confirmLoading" @click="confirm">
        确认
      </el-button>
      <el-button @click="close"> 取消 </el-button>
    </div>
  </el-dialog>
</template>

<script>
import {
  queryReportWorkUser,
  saveWorkPeoples,
  getWorkPeoples,
} from "@/api/production/plan";
import { SlickList, SlickItem } from "vue-slicksort";
import bus from "@/utils/bus";
export default {
  components: { SlickList, SlickItem },
  data() {
    return {
      show: false,
      allPeoples: [],
      peoples: [],
      activePeoples: [],
      queryParams: {
        blurry: null,
        machId: null,
      },
      confirmLoading: false,
    };
  },
  methods: {
    //获取所有设备人员数据
    async queryReportWorkUser() {
      if (this.queryParams.blurry) {
        this.peoples = this.allPeoples.filter((item) => {
          return item.username.indexOf(this.queryParams.blurry) !== -1;
        });
      } else {
        const res = await queryReportWorkUser(
          this.queryParams.machId,
          this.queryParams.blurry
        );
        if (res.success) {
          res.data.content.forEach((item) => {
            item.checked = false;
          });
          this.allPeoples = res.data.content;
          this.peoples = this.allPeoples;
          this.getWorkPeoples();
        }
      }
    },
    //获取设备已经设置过的到岗人员
    async getWorkPeoples() {
      const res = await getWorkPeoples(this.queryParams.machId);
      if (res.success) {
        this.activePeoples = [];
        this.allPeoples.forEach((item) => {
          item.checked = false;
          res.data.content.some((el) => {
            if (item.id == el.id) {
              item.checked = true;
              this.activePeoples.push(item);
              return true;
            }
          });
        });
      }
    },
    showDialog(machId) {
      this.show = true;
      this.queryParams.machId = machId;
      this.queryReportWorkUser();
    },
    close() {
      this.show = false;
      this.queryParams = {
        blurry: null,
        machId: null,
      };
      this.peoples = [];
      this.activePeoples = [];
    },
    async confirm() {
      //保存到岗人员
      this.confirmLoading = true;
      const ids = this.activePeoples.map((item) => item.id);
      const res = await saveWorkPeoples({
        workPeoples: ids,
        id: this.queryParams.machId,
      });
      if (res.success) {
        this.$message({
          message: "到岗人员设置成功",
          type: "success",
          duration: 800,
        });
        this.confirmLoading = false;
        this.show = false;
        this.close();
        bus.$emit('getWorkPeoples')
      } else {
        this.confirmLoading = false;
      }
    },
    // 清空已选择的工艺
    clearList() {
      this.peoples.forEach((item) => {
        item.checked = false;
      });
      this.activePeoples = [];
    },
    //移除
    delPeople(el) {
      this.peoples.some((item) => {
        if (item.id == el.id) {
          item.checked = false;
        }
      });
      this.activePeoples = this.activePeoples.filter(
        (item) => item.id !== el.id
      );
    },
    //添加
    selectPeople(item) {
      console.log(item, "item");
      if (item.checked) {
        this.$message.warning("请不要重复选择！");
      } else {
        item.checked = true;
        const obj = { ...item, sort: this.activePeoples.length };
        this.activePeoples.push(obj);
      }
    },
    getNewArray(newList) {
      newList.forEach((ele, index) => {
        if (ele) {
          ele.sort = index + 1;
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.reportPeopleDialog {
  ::v-deep.el-dialog__body {
    padding-top: 0;
  }
}
.footer {
  padding: 20px 0 0;
  display: flex;
  justify-content: center;
}

.title {
  text-align: left;
  font-weight: bold;
  font-size: 20px;
  color: #000000;
}

.peopleList {
  height: 252px;
  background: #ffffff;
  border-radius: 4px 4px 4px 4px;
  border: 1px solid #e1e5ea;
  overflow-y: auto;

  .note {
    padding: 15px;
    text-align: center;
    color: #888;
  }
  .peoples_item {
    width: 100%;
    position: relative;
    transition: all 0.3s;
    height: 50px;
    line-height: 50px;
    cursor: pointer;
    display: flex;
    align-items: center;
    padding: 0 20px;
    color: #000000;
    > div {
      flex-grow: 1;
      text-align: center;
      font-size: 20px;
    }

    i {
      color: #a9a9a9;
      font-size: 22px;
      width: 30px;
    }

    &:hover {
      background: #55bae130 !important;
      color: #3f6589;
    }
  }
  .peoples_item:nth-child(2n + 1) {
    background-color: #ffffff;
  }
  .peoples_item:nth-child(2n) {
    background-color: #f5f7fa;
  }

  .activeItem {
    color: #46a6ff !important;
  }
}

.activePeople {
  .list_note {
    color: #888;
    font-size: 12px;
    padding: 10px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .left {
      font-size: 16px;
      color: #000000;
    }
    .right {
    }
  }

  .list_table {
    .list {
      height: 202px;
      margin: 0 auto;
      padding: 0;
      overflow: auto;
      background: #ffffff;
      border-radius: 4px 4px 4px 4px;
      border: 1px solid #e1e5ea;
      .list-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        height: 50px;
        box-sizing: border-box;
        user-select: none;
        color: #333;
        font-weight: 400;
        background-color: #fff;
        border-bottom: 1px solid #e1e5ea;
        div {
          font-size: 16px;
          color: #1d2129;
          padding-left: 20px;
        }
        .el-button {
          width: 71px;
          height: 100%;
          background: #f5f7fa;
          font-size: 16px;
          color: #4e5969;
          border-right: 0;
          border-top: 0;
          border-bottom: 0;
          border-left: 1px solid #e1e5ea;
        }
        &:hover {
          background-color: #58a3f608;
        }
      }
    }
  }
}
</style>
