<template>
  <div id="app2">
    <AdvancedForm :configuration="tableConfiguration" :table-data="tableData" :attrs="attrs"
      @tableBtnClick="tableBtnClick" />
    <div v-if="uploadShow" class="upload">
      <el-form ref="form" :inline="true" :model="form" :rules="rules" class="demo-form-inline">
        <el-select v-model="form.type" placeholder="请选择文件类型">
          <el-option v-for="doc in docData" :key="doc.value" :label="doc.label" :value="doc.value" />
        </el-select>
      </el-form>

      <!-- 拖拽上传 -->
      <el-upload drag class="upload-demo" :action="baseUrl + `/erp/transport/upload`" :file-list="fileList" :headers="headers"
        :show-file-list="false" :before-upload="beforeAvatarUpload" :on-success="uploadSuccess" :on-error="uploadError"
        :data="form" auto-upload name="multipartFile" v-loading="importLoading">
        <i class="el-icon-upload" />
        <div class="el-upload__text">
          将文件拖到此处，或
          <em>点击上传</em>
          <div class="el-upload__tip">
            只能上传*.doc, *.xls, *.docx, *.xlsx,,*.txt *.jpg, *.jpeg, *.gif,
            *.png .pdf文件
          </div>
        </div>
      </el-upload>
    </div>
  </div>
</template>

<script>
// import AdvancedForm from "../AdvancedForm";
import AdvancedForm from "@/components/AdvancedForm";
import { findConfig } from "@/utils/configuration.js";
import { getToken } from "@/utils/auth";
import { fileQuery, fileDelete } from "@/api/order";
import * as transportApi from "@/api/logistics/transport";
import { downloadFile } from "@/utils/index";
import workOption from "@/api/production/workSheet";
export default {
  name: "App",
  components: {
    AdvancedForm,
  },
  props: {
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
      default: () => { },
    },
    orderState: {
      type: String,
      default: "SAVED",
    },
  },
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      fileList: [],
      importLoading: false,
      isShow: false,
      form: {
        type: "",
        resourceId: this.orderId,
        resourceCode: this.orderState,
        // resourceType: "st_transport",
      },
      rules: {
        type: [
          {
            required: true,
            message: "请先选择文档类型",
            trigger: "blur",
          },
        ],
      },
      docData: [
        {
          label: "TIFF文件",
          value: "TIFF",
        },
        {
          label: "PPF文件",
          value: "PPF",
        },
        {
          label: "刀模文件",
          value: "DIE",
        },
        {
          label: "折手文件",
          value: "FLOD",
        },
        {
          label: "完稿文件",
          value: "COMPLETE",
        },
        {
          label: "大型文件",
          value: "PLATE",
        },
        {
          label: "盒型文件",
          value: "BOX",
        },
        {
          label: "其他文件",
          value: "OTHERS",
        },
      ],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 120,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "download",
            handleType: "download",
            text: "下载",
          },
          {
            type: "text",
            icon: "delete",
            handleType: "delete",
            text: "删除",
          },
        ],
      },
      tableData: [],
      tableConfiguration: [],
      uploadShow: true,
      emptyColumn: {
        visible: true,
      },
    };
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
  },
  watch: {
    orderState: {
      handler() {
        if (this.orderState == "SAVED") {
          this.uploadShow = true;
        } else {
          this.uploadShow = true;
        }
      },
      immediate: true,
    },
  },
  mounted: function () {
    this.handleLayoutData();
    this.getTableData();
  },
  methods: {
    // 附件上传前的处理
    beforeAvatarUpload() {
      if (this.form.type === null || this.form.type === "") {
        this.$message.error("请选择文件类型");
        return false;
      } else {
        this.importLoading = true;
        return true;
      }
    },

    // 上传成功后
    uploadSuccess(res) {
      if (res.success) {
        this.$message.success("导入成功！");
        this.fileList = [];
        this.importLoading = false;
        this.isShow = false;
        this.clearForm();
        this.getTableData({});
      } else {
        this.$message.error("导入失败");
        this.importLoading = false;
        this.isShow = false;
      }
    },

    // 自定已上传
    customUpload(content) {
      alert("开始上传");
      console.log(content);
      const params = new FormData();
      params.append("file", content.file);
      // request({
      //   url: content.action,
      //   method: "post",
      //   data: params,
      //   header: content.headers,
      //   responseType: "blob",
      // })
      //   .then((res) => {
      //     if (!res.size) {
      //       this.$message.success("导入成功！")
      //       this.fileList = []
      //       // this.crud.importLoading = false
      //       this.crud.refresh()
      //     } else {
      //       downloadFile(res, this.crud.title + "导入失败数据", "xlsx")
      //       // this.crud.importLoading = false
      //     }
      //   })
      //   .catch((err) => {
      //     console.log(err, "err")
      //   })
    },

    // / 上传失败
    uploadError(error) {
      if (error) {
        setTimeout(() => {
          this.isShow = false;
          this.importLoading = false;
          this.$message.error("发生一些未知的错误...请稍后重试");
        }, 300);
      }
    },

    /**
     * 订单管理-自定义布局数据处理
     */
    handleLayoutData() {
      // 原始数据
      const mockData2 = findConfig("337");
      // let mockData2Typ = mockData2.layoutDetailsDtos.find(item => item.fieldName === 'type')
      // mockData2Typ.fieldName = 'typeName'
      // 处理后数据(select数据+操作项添加)
      const data2 = JSON.parse(JSON.stringify(mockData2));
      const operateMock = JSON.parse(JSON.stringify(this.tableOperate));
      // if (this.orderState != "SAVED") {
      //   operateMock.buttonData.splice(1, 1);
      // }
      data2.layoutDetailsDtos.push(operateMock);
      data2.layoutDetailsDtos.push(this.emptyColumn);
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.getTableData({});
    },

    /**
     * 获取table数据
     */
    getTableData(pager = {}) {
      const params = Object.assign({}, pager, { id: this.orderId });
      transportApi
        .fileQuery(params)
        .then((res) => {
          if (res.success) {
            const mock = Object.assign(
              {},
              {
                content: res.data.content,
                totalElements: res.data.content.length,
                /* content: res.data.content.records,
                totalElements: res.data.content.total */
              }
            );
            this.tableData = mock;
            console.log(res);
          }
        })
        .catch((err) => {
          this.$message.error("发生未知错误或服务器未连接，请稍后重试");
        });
    },

    // 重置表单
    clearForm() {
      this.form = {
        type: "",
        resourceId: this.orderId,
      };
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      switch (handleType) {
        case "delete":
          // 删除附件
          // console.log(row);
          this.$confirm("确定删除吗？", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }).then(() => {
            this.deleteFile(row.id);
          });
          break;
        case "download":
          // 删除附件
          // console.log(row);
          this.download(row);
          break;
      }
    },
    // 下载
    download(row) {
      // console.log(row, "row");
      const str = row.name;
      const name = row.name.substring(0, str.lastIndexOf("."));
      const suffix = row.name.substring(str.lastIndexOf("."), str.length);
      this.downloadFun(row.path, str, suffix);
    },

    downloadFun(href, name, suffix) {
      /* const link = document.createElement("a");
      link.style.display = "none";
      link.href = href;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link); */
      // 解决文件名乱码
      this.downloadReName(href, name);
    },
    getBlob(url) {
      return new Promise((resolve) => {
        const xhr = new XMLHttpRequest();

        xhr.open("GET", url, true);
        xhr.responseType = "blob";
        xhr.onload = () => {
          if (xhr.status === 200) {
            resolve(xhr.response);
          }
        };

        xhr.send();
      });
    },
    downloadReName(url, filename) {
      this.getBlob(url).then((blob) => {
        this.saveAs(blob, filename);
      });
    },
    saveAs(blob, filename) {
      if (window.navigator.msSaveOrOpenBlob) {
        navigator.msSaveBlob(blob, filename);
      } else {
        const link = document.createElement("a");
        const body = document.querySelector("body");

        link.href = window.URL.createObjectURL(blob);
        link.download = filename;

        // fix Firefox
        link.style.display = "none";
        body.appendChild(link);

        link.click();
        body.removeChild(link);

        window.URL.revokeObjectURL(link.href);
      }
    },

    // 删除附件
    deleteFile(id) {
      fileDelete(id)
        .then((res) => {
          if (res.success) {
            console.log(res);
            this.$message.success("删除成功！");
            this.getTableData({});
          }
        })
        .catch((err) => {
          ththis.$message.error("发生未知错误或服务器未连接，请稍后重试");
        });
    },
    // 删除
    // del(id) {
    //   workOption.delFile(id).then(res => {
    //     if (res.success) {
    //       this.getFileList();
    //     }
    //   });
    // }
  },
};
</script>

<style lang="scss" scoped>
#app2 {
  width: 100%;
  padding: 0 10px;
  box-sizing: border-box;

  .upload {
    display: flex;
    justify-content: space-between;
    margin-top: 20px;
    height: 200px;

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
