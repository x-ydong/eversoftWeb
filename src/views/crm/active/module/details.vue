<template>
  <div style="padding:20px;width:100%">
    <div class="header">
      <div class="top">
        <div>
          <div class="img">
            <svg
              class="icon"
              style="
                width: 1em;
                height: 1em;
                vertical-align: middle;
                fill: currentColor;
                overflow: hidden;
              "
              viewBox="0 0 1024 1024"
              version="1.1"
              xmlns="http://www.w3.org/2000/svg"
              p-id="2428"
            >
              <path
                d="M0 0h1024v1024H0z"
                fill="#202425"
                opacity=".01"
                p-id="2429"
              ></path>
              <path
                d="M102.4 68.266667h546.133333a34.133333 34.133333 0 0 1 34.133334 34.133333v102.4h238.933333a34.133333 34.133333 0 0 1 32.392533 44.919467L889.309867 443.733333l64.682666 194.013867A34.133333 34.133333 0 0 1 921.6 682.666667H443.733333a34.133333 34.133333 0 0 1-34.133333-34.133334v-102.4H136.533333v375.466667a34.133333 34.133333 0 1 1-68.266666 0V102.4a34.133333 34.133333 0 0 1 34.133333-34.133333z m34.133333 409.6h307.2a34.133333 34.133333 0 0 1 34.133334 34.133333v102.4h396.3904l-53.316267-159.880533a34.133333 34.133333 0 0 1 0-21.572267L874.257067 273.066667H648.533333a34.133333 34.133333 0 0 1-34.133333-34.133334V136.533333H136.533333v341.333334z"
                fill="#202425"
                p-id="2430"
              ></path>
            </svg>
          </div>
          <div class="top_text">
            <p>市场活动</p>
            <p>{{ form.name }}</p>
          </div>
        </div>
        <div>
          <el-button
            icon="el-icon-edit"
            :disabled="form.state == 'FINISHED' || form.state == 'OVER'"
            @click="edit"
            type="primary"
            size="mini"
            >编辑</el-button
          >
          <!-- <el-button size="mini">更换负责人</el-button> -->
        </div>
      </div>
      <div class="bottom">
        <div>
          <p>活动类型</p>
          <p>{{ form.activityType }}</p>
        </div>
        <div>
          <p>开始时间</p>
          <p>{{ form.beginDate }}</p>
        </div>
        <div>
          <p>结束时间</p>
          <p>{{ form.endDate }}</p>
        </div>
        <div>
          <p>活动状态</p>
          <p class="endBefore">{{ form.state | state }}</p>
        </div>
        <div>
          <p>负责人</p>
          <p>{{ form.leader }}</p>
        </div>
        <div>
          <p>更新日期</p>
          <p>{{ form.gmtModified }}</p>
        </div>
      </div>
    </div>
    <div class="body">
      <div>
        <el-tabs v-model="activeName">
          <el-tab-pane style="padding: 0px 15px" label="基本信息" name="first">
            <p class="tabs_title">基本信息</p>
            <Basic :formData="formData"></Basic>
          </el-tab-pane>
          <el-tab-pane style="padding: 0px 15px" label="跟进记录" name="second">
            <p class="tabs_title">跟进记录</p>
            <template v-for="item in form.followRecordDtoList">
              <div :key="item.id" class="record-box">
                <div>
                  <p style="font-size: 14px">{{ item.createPeople }}</p>
                  <p
                    style="
                      padding-top: 5px;
                      padding-bottom: 10px;
                      font-size: 12px;
                    "
                  >
                    {{ item.gmtCreate }}
                  </p>
                  <p style="font-size: 16px; color: black">
                    {{ item.content }}
                  </p>
                </div>
                <div>
                  <!-- <el-button @click="del(item.id)" type="danger" size="mini"
                      >删除</el-button
                    > -->
                </div>
              </div>
            </template>
          </el-tab-pane>
        </el-tabs>
      </div>
      <div class="record">
        <div>
          <span>跟进记录</span>
        </div>
        <div style="text-align: right">
          <el-input
            type="textarea"
            placeholder="请输入内容"
            show-word-limit     
            :rows="15"
            v-model="recordForm.content"
          >
          </el-input>
          <el-button
            style="margin-top: 10px"
            @click="sendRecord"
            type="primary"
            size="mini"
          >
            发布</el-button
          >
        </div>
      </div>
    </div>
    <template v-if="dialogVisible">
      <el-dialog
        title="编辑"
        :visible.sync="dialogVisible"
        width="50%"
        append-to-body
      >
        <Form @handleAddTrue="handleEdit" :formData="formData"></Form>
      </el-dialog>
    </template>
  </div>
</template>
<script>
import Basic from "./basic.vue";
import Form from "./form.vue";
import { recordSave, recordDel } from "@/api/crm/com";
import { getid } from "@/api/crm/activity";
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'

export default {
  filters: {
    state: function (v) {
      switch (v) {
        case "SAVED":
          return "保存";
        case "FINISHED":
          return "完成";
        case "OVER":
          return "停止";
        default:
          return v;
      }
    },
  },
  name: "details",
  props: {
    formData: {
      type: Object,
    },
  },
  components: {
    Basic,
    Form,
  },
  mounted() {
    console.log(this.form);
  },
  methods: {
    edit(){
        this.$layer.iframe({
        content: {
          content: Form, //组件
          parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
          data: {
            formData:this.formData
          },
        },
        area:defaultWindowSize(),
        title: '编辑',
        shade: true,
        shadeClose: false,
        scrollbar: true,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显
        cancel: () => {
          this.getdata()
        }
      });
    },
    async del(id) {
      let res = await recordDel(id);
      if (res.success) {
        this.getdata();
        this.$message.success("删除成功");
      }
    },
    async sendRecord() {
      if (this.recordForm.content == "") {
        return;
      }
      let res = await recordSave(this.recordForm);
      if (res.success) {
        this.$message.success("发布成功");
        this.recordForm.content = "";
        this.getdata();
      }
    },
    async getdata() {
      let res = await getid(this.form.id);
      if (res.success) {
        this.$set(
          this.form,
          "followRecordDtoList",
          res.data.content.followRecordDtoList
        );
      }
    },
    async getData() {
      let res = await getid(this.form.id);
      if (res.success) {
        this.form = res.data.content;
      }
    },
    handleEdit() {
      this.getData();
      this.dialogVisible = false;
    },
  },
  data() {
    return {
      dialogVisible: false,
      dataUpdata: "",
      activeName: "first",
      input2: "",
      form: this.formData,
      recordForm: {
        createPeopleId: this.$store.state.user.user.id,
        pid: this.formData.id,
        content: "",
        createPeople: localStorage.getItem("username"),
      },
    };
  },
};
</script>
<style lang='scss' scoped>
.header > .top {
  display: flex;
  align-content: center;
  justify-content: space-between;
}
.header > .top > div:nth-child(2) {
  margin: auto 0;
  .el-dropdown {
    margin: 0px 10px;
  }
}
.top .top_text > :nth-child(2) {
  padding-top: 10px;
  font-size: 18px;
  color: black;
  font-weight: bold;
}
.header .top .img {
  width: 50px;
  background-color: #ff7e10;
  border-radius: 5px;
  margin-right: 10px;
  height: 50px;
  text-align: center;
  line-height: 50px;
  > svg {
    font-size: 30px;
    > path {
      fill: white;
    }
    color: white;
  }
}
.header .top > div:nth-child(1) {
  display: flex;
  align-content: center;
  justify-content: center;
}
.header .bottom {
  padding: 0px 10px;
  margin-top: 30px;
  display: flex;
  justify-content: space-between;
  div {
    p:nth-child(2) {
      padding-top: 5px;
      color: black;
    }
  }
}
.body {
  display: flex;
  margin-top: 40px;
  justify-content: space-between;
  > div {
    box-shadow: 0 1px 1px 0 rgb(0 0 0 / 10%);
  }
  > div:nth-child(1) {
    width: 68%;
  }
  > div:nth-child(2) {
    width: 28%;
  }
}
>>> .el-tabs__nav-scroll {
  padding-left: 5px;
  background-color: #f5f6f9;
}
.body > .record {
  > div:nth-child(1) {
    height: 40px;
    background-color: #f5f6f9;
    box-sizing: border-box;
    span {
      vertical-align: middle;
      display: inline-block;
      padding-top: 12px;
      padding-left: 10px;
    }
  }
  > div:nth-child(2) {
    padding: 20px;
  }
}
.tabs_title {
  display: inline-block;
  font-weight: bold;
  color: black;
  &::before {
    content: "";
    display: inline-block;
    width: 4px;
    margin: 0px 10px;
    height: 14px;
    background-color: #1d92ff;
  }
}
.endBefore {
  &::before {
    content: "";
    display: inline-block;
    width: 5px;
  }
}
.record-box {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  padding-left: 20px;
  padding-right: 20px;
  padding-bottom: 10px;
  box-shadow: 0 1px 1px 0 rgb(0 0 0 / 10%);
}
</style>