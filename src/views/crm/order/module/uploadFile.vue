<template>
  <div class="box">
    <div style="width: 100%">
      <el-table :data="tableData" style="width: 100%">
        <el-table-column type="index" width="50" label="序号">
        </el-table-column>
        <template v-for="item in tableConfiguration">
          <el-table-column
            :key="item.id"
            :prop="item.fieldName"
            :label="item.label"
            align="center"
          >
          </el-table-column>
        </template>
        <el-table-column fixed="right" label="操作" width="150">
          <template slot-scope="scope">
            <el-button size="mini" type="primary" @click="download(scope.row)">
              下载
            </el-button>
            <el-button size="mini" type="danger" @click="del(scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="upload">
      <el-select
        placeholder="文件类型"
        size="mini"
        style="margin-right: 10px"
        v-model="form.type"
      >
        <el-option
          v-for="doc in options"
          :key="doc.value"
          :label="doc.label"
          :value="doc.value"
        />
      </el-select>
      <el-upload
        class="upload-demo"
        drag
        :before-upload="beforeAvatarUpload"
        :on-success="uploadSuccess"
        :on-error="uploadError"
        :show-file-list="false"
        :headers="headers"
        :data="form"
        name="multipartFile"
        :action="baseUrl + `/crm/order/upload`"
        multiple
        v-loading="importLoading"
      >
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
      </el-upload>
    </div>
  </div>
</template>
<script>
import { findConfig } from "@/utils/configuration.js";
import { getToken } from "@/utils/auth";
import { fileGet, crmFileDel } from "@/api/crm/order";
export default {
  props: {
    resourceId: {
      type: String,
      default: null,
    },
  },
  data() {
    return {
      importLoading: false,

      options: [
        // {
        //   label: "PDF文件",
        //   value: "PDF",
        // },
        {
          label: "其他文件",
          value: "OTHERS",
        },
      ],
      form: {
        resourceType:"CRM订单",
        type: "",
        resourceId: this.resourceId,
      },
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      tableConfiguration: [],
      tableData: [],
    };
  },
  methods: {
    download(row) {
      // let name  = row.name.substring(0, row.name.lastIndexOf("."))
      const link = document.createElement("a");
      link.style.display = "none";
      link.href = row.path;
      link.download = row.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    async del(row) {
      let res = await crmFileDel(row.id);
      if (res.success) {
        this.$message.success("删除成功");
        this.getData();
      }
    },
    uploadError(err) {
      console.log(err);
      if (err) {
        this.$message.error("文件上传失败");
      }
    },
    uploadSuccess(res) {
      if (res.success) {
        this.$message.success("文件上传成功");
        this.getData();
      } else {
        this.$message.error("文件上传失败");
      }
      this.importLoading = false;
    },
    beforeAvatarUpload(e) {
      if (this.form.type === null || this.form.type === "") {
        console.log(e, "edata");
        this.$message.error("请选择文件类型");
        return false;
      } else {
        this.importLoading = true;
        return true;
      }
    },
    async getData() {
      let res = await fileGet(this.resourceId);
      if (res.success) {
        this.tableData = res.data.content
      }
    },
    info() {
      const configData = findConfig("337");
      let tableConfiguration = JSON.parse(JSON.stringify(configData));
      this.tableConfiguration = tableConfiguration.layoutDetailsDtos;
    },
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
  },
  created() {
    this.info();
    this.getData();
  },
};
</script>

<style lang="scss" scoped>
.box {
  padding: 30px;
  display: flex;
  flex-direction: column;
}
.upload {
  margin-top: 30px;
  width: 100%;
  display: flex;
}
</style>
