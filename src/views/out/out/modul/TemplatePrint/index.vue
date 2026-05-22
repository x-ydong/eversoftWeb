<template>
  <div id="app" class="advanced-form-print">
    <el-select
      v-model="templateId"
      size="mini"
      placeholder="请选择打印模板"
      style="margin-top: 5px;margin-left: 10px;"
    >
      <el-option
        v-for="item in templates"
        :key="item.reportId"
        :label="item.name"
        :value="item.reportId"
      ></el-option>
    </el-select>
    <!-- <el-button
      style="margin-top: 5px;margin-left: 7px;"
      size="mini"
      type="info"
      @click="previewForm"
    >预览</el-button> -->
    <el-button
      class="print"
      style="margin-top: 5px;margin-left: 7px;"
      size="mini"
      type="info"
      @click="printForm"
      >打印</el-button
    >
  </div>
</template>

<script>
import * as commonApi from "@/api/common";
import Preview from "./Preview";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { Notification } from "element-ui";
export default {
  name: "templatePrint",
  data() {
    return {
      templateId: "",
      templates: [],
      main: [],
      details: [],
      material:[],
      baseURL:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_PRINT_REPORT_API
          : window.PRINT_REPORT_API
    };
  },
  props: {
    fromModel: {
      type: String,
      default: ""
    },
    moduleName: {
      type: String,
      default: ""
    },
    printTemplate: {
      type: Object,
      default: () => {
        return {
          main: [],
          details: [],
          material:[]
        };
      }
    },
    workPrintTemplate: {
      type: Array,
      default: () => []
    }
  },
  filters: {},
  components: {},
  mounted() {
    this.getTemplates();
  },
  methods: {
    getTemplates() {
      let params = {
        factoryId: sessionStorage.getItem("factoryId"),
        module: this.moduleName
      };
      commonApi
        .getTemplatesByName(params)
        .then(res => {
          if (res.success) {
            this.templates = res.data.content;
            this.$nextTick(function() {
              if (
                Array.isArray(res.data.content) &&
                res.data.content.length > 0
              )
                this.templateId = res.data.content[0].reportId;
            });
          }
        })
        .catch(() => {});
    },
    printForm() {
      if (
        this.templateId === undefined ||
        this.templateId === null ||
        this.templateId === ""
      ) {
        return false;
      } 
      
      let obj = [];
      obj.push(this.printTemplate.main);
      obj.push(this.printTemplate.details);
      obj.push(this.printTemplate.material);

      let params = {
        templateId: this.templateId,
        json: JSON.stringify(obj),
        format: "pdf",
        inline: true
      };
      commonApi
        .previewForm(params)
        .then(res => {
          if (res.code == 0 && res.data) {
            window.open(`${this.baseURL}/pdf/${res.data}`);
          } else {
            Notification.error({
              title: res.msg
            });
          }
        })
        .catch(() => {});
    },
    //发送打印数据
    previewForm() {
      if (
        this.templateId === undefined ||
        this.templateId === null ||
        this.templateId === ""
      ) {
        return false;
      }
      let obj = [];
      obj.push(this.printTemplate.main);
      obj.push(this.printTemplate.details);
      let params = {
        templateId: this.templateId,
        json: JSON.stringify(obj),
        format: "html",
        inline: true
      };
      commonApi
        .previewForm(params)
        .then(res => {
          this.$layer.iframe({
            content: {
              content: Preview,
              parent: this,
              data: {
                db: sessionStorage.getItem("db"),
                reportRaw: res.data
              }
            },
            area: defaultWindowSize(),
            offset: iframeLocation(),
            title: "打印预览",
            maxmin: true,
            shade: true,
            shadeClose: false,
            resize: true,
            resizeOptions: {
              icon: true, //是否显示右下角图标 默认显示 false隐藏
              dom: true, //是否开启右下角拉伸
              right: false, //是否开启右边界拉伸
              bottom: false //是否开启底部边界拉伸
            }
          });
        })
        .catch(() => {});
    }
  }
};
</script>

<style scoped>
.print{
  color: #909399;
  background-color: #f4f4f5;
  border-color: #909399;
}
.print:hover {
  color: #fff;
  background: #909399;
  border-color: #606266;
}
#app {
  font-family: "Avenir", Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
}

.el-input__suffix {
  cursor: pointer;
}
::v-deep .el-table th.gutter {
  display: table-cell !important;
}
.advanced-form-print
  ::v-deep
  .el-select
  .el-input.is-disabled
  .el-input__inner {
  height: 28px !important;
}
.advanced-form-print ::v-deep .el-input--mini .el-input__inner {
  height: 28px !important;
}
::v-deep .el-input.is-disabled .el-input__inner {
  background-color: #fff;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}
</style>
