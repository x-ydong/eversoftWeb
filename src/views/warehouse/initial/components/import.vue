<template>
  <div id="app2">
    <div class="upload">
      <!-- 点击上传 -->
      <el-upload
        class="upload-demo"
        :action="baseUrl + api"
        :headers="headers"
        :show-file-list="false"
        :before-upload="beforeAvatarUpload"
        :on-success="uploadSuccess"
        :on-error="uploadError"
        auto-upload
        accept=".xlsx,.xls"
      >
        <div class="el-upload__text">
          <el-button :icon="icon" size="mini" type="primary"
            >导入数据</el-button
          >
        </div>
      </el-upload>
    </div>
  </div>
</template>

<script>
import { getToken } from "@/utils/auth";
export default {
  name: "app",
  components: {},
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      fileList: [],
    };
  },
  props: {
    icon: {
      type: String,
      default: "",
    },
    layerid: {
      type: String,
      default: "",
    },
    orderId: {
      type: String,
      default: "",
    },
    attrs: {
      type: Object,
      default: () => {},
    },
    orderState: {
      type: String,
      default: "SAVED",
    },
    api: {
      type: String,
      required: true,
      default: "",
    },
  },
  mounted: function () {},
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
  },
  watch: {},
  methods: {
    // 附件上传前的处理
    beforeAvatarUpload() {
      return true;
    },

    // 上传成功后
    uploadSuccess(res) {
      if (res.success) {
        this.$message.success("导入成功！");
        this.fileList = [];
        this.$emit("success");
      } else {
        this.$alert(res.message, "导入错误提示信息", {
          dangerouslyUseHTMLString: true,
          customClass: "scroll",
        });
      }
    },

    // 上传失败
    uploadError(error) {},
  },
};
</script>

<style lang="scss" scoped>
#app2 {
  padding: 0 10px;
  box-sizing: border-box;
  .upload {
    display: flex;
    justify-content: space-between;
    height: auto;
    .demo-form-inline {
      width: 200px;
      margin-right: 10px;
    }
    ::v-deep .upload-box {
      width: calc(100% - 200px);
    }
    .upload-demo {
      width: 100%;
    }
    ::v-deep .el-upload {
      width: 100%;
    }
    ::v-deep .el-upload-dragger {
      width: 100%;
    }
  }
  ::v-deep .el-table--scrollable-x .el-table__body-wrapper {
    min-height: 280px;
  }
  ::v-deep #app {
    height: auto;
  }
}
</style>
<style>
.scroll .el-message-box__message {
  overflow: auto;
  max-height: 400px;
}
</style>
