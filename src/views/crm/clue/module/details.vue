<template>
  <div style="padding:20px;width:100%;">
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
              p-id="1774"
            >
              <path
                d="M740 161c-61.8 0-112 50.2-112 112 0 50.1 33.1 92.6 78.5 106.9v95.9L320 602.4V318.1c44.2-15 76-56.9 76-106.1 0-61.8-50.2-112-112-112s-112 50.2-112 112c0 49.2 31.8 91 76 106.1V706c-44.2 15-76 56.9-76 106.1 0 61.8 50.2 112 112 112s112-50.2 112-112c0-49.2-31.8-91-76-106.1v-27.8l423.5-138.7c20.9-6.8 34.9-26.2 34.9-48.2V378.2c42.9-15.8 73.6-57 73.6-105.2 0-61.8-50.2-112-112-112z m-504 51c0-26.5 21.5-48 48-48s48 21.5 48 48-21.5 48-48 48-48-21.5-48-48z m96 600c0 26.5-21.5 48-48 48s-48-21.5-48-48 21.5-48 48-48 48 21.5 48 48z m408-491c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48z"
                p-id="1775"
              ></path>
            </svg>
          </div>
          <div class="top_text">
            <p>{{ form.name }}</p>
          </div>
        </div>
        <div>
          <el-button icon="el-icon-edit" @click="edit" type="primary" size="mini"
            >编辑</el-button
          >
          <el-button  v-if="activeName=='clue'" size="mini"  type="success" @click="change" > 转化为客户</el-button>
        </div>
      </div>
      <div class="bottom">
        <div>
          <p>公司</p>
          <p>{{ form.company }}</p>
        </div>
        <div>
          <p>线索来源</p>
          <p>{{ form.clueSource }}</p>
        </div>
        <div>
          <p>状态</p>
          <p>{{ form.state | state }}</p>
        </div>
        <div>
          <p>负责人</p>
          <p class="endBefore">{{ form.salesman }}</p>
        </div>
        <div>
          <p>最后跟进时间</p>
          <p>{{ form.gmtModified }}</p>
        </div>
        <!-- <div>
          <p>更新日期</p>
          <p>{{ dataUpdata }}</p>
        </div> -->
      </div>
    </div>
    <div class="body">
      <div>
        <el-tabs v-model="activeNames">
          <el-tab-pane label="基本信息" name="clue">
            <p class="tabs_title">基本信息</p>
            <Basic :formData="formData"></Basic>
          </el-tab-pane>
          <el-tab-pane label="跟进记录" name="cluepool">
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
import { recordSave, recordDel } from "@/api/crm/com";
import Basic from "./basic.vue";
import Form from "./form.vue";
import { change } from "@/api/crm/clue";
import { getid } from "@/api/crm/clue";
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'

export default {
  filters: {
    state: function (v) {
      switch (v) {
        case "SAVED":
          return "保存";
        case "REVIEWED":
          return "回访";
        case "FINISHED":
          return "完成";
        default :
        return  v
      }
    },
  },
  name: "details",
  props: {
    activeName:{
      type:String,
    },
    formData: {
      type: Object,
    },
  },
  components: {
    Basic,
    Form,
  },
  mounted() {
    console.log(this.activeName ,'activeName')
    console.log(this.formData, "this,fr");
  },
  methods: {
    edit(){
         this.$layer.iframe({
        title: "编辑",
        content: {
          content: Form, //组件
          parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
          data: {
            formData:this.formData
          },
        },
        area: ["800px", "500px"],
        shade: true,
        shadeClose: false,
        scrollbar: true,
        offset: iframeLocation(800, 500),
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
        this.getdata();
        this.recordForm.content = "";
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
        this.form =  res.data.content
      }
    },
    handleEdit() {
      this.getData()
      this.dialogVisible = false;
    },
    async change() {
      let res = await change(this.formData.id);
      if (res.success) {
        this.$message.success("转化成功");
            this.$emit("handleAddTrue", true);

      }
    },
  },
   destroyed() {
    bus.$off("refresh");
  },
  data() {
    return {
      recordForm: {
        createPeopleId: this.$store.state.user.user.id,
        pid: this.formData.id,
        content: "",
        createPeople: localStorage.getItem("username"),
      },
      dialogVisible: false,
      dataUpdata: "",
      activeNames: "clue",
      input2: "",
      form: this.formData,
    };
  },
};
</script>
<style lang='scss' scoped>


 >>> [class^=vl-notify]{
  z-index: 2300 !important;
}
 >>> .vl-notify.vl-notify-alert{
  z-index: 2333 !important;
}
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
  background-color: #13bc83;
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