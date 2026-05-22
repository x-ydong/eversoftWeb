<template>
  <div class="luck-sheet-box">
    <div>
      <!-- <input id="uploadBtn" type="file" @change="loadExcel" />

      <a href="javascript:void(0)" @click="downloadExcel"
        >Download source xlsx file</a
      > -->
      <el-button type="primary" @click="downloadExcel"> 保存 </el-button>
      <el-button type="primary" @click="back"> 返回 </el-button>
    </div>
    <div v-if="templateId" id="luckysheet"></div>
    <div v-show="isMaskShow" id="tip">Downloading</div>
  </div>
</template>

<script>
/**
 * 为什么LuckyExcel和window.luckysheet混用
 * 可能有些方法没有
 */
import LuckyExcel from "luckyexcel";
import { exportExcel } from "./export";
import axios from "axios";
export default {
  props: {
    templateId: {
      type: String,
      defalut: "",
    },
  },
  name: "LuckySheet",
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_PRINT_REPORT_API
          : window.PRINT_REPORT_API,
      isMaskShow: false,
      excelName: "",
    };
  },
  watch: {
    templateId: {
      handler(val) {
        if (val) {
          console.log(val, "sssssss");
          this.getReportTemplate();
        }
      },
    },
    immediate: true,
  },

  mounted() {
    try {
      this.$nextTick(() => {
        window.luckysheet.create({
          showinfobar: false, // 标题部分信息
          container: "luckysheet",
          lang: "zh",
        });
      });
    } catch (err) {
      console.log(err, "sssssssssss");
    }
  },
  methods: {
    back() {
      window.luckysheet.destroy();
      this.$emit("close");
    },

    getReportTemplate() {
      this.loading = true;
      axios
        .get(this.baseUrl + "/Reporting/GetTemplateById", {
          params: { id: this.templateId },
        })
        .then((response) => {
          if (response.data.code === 0 && response.data.data.file) {
            this.init(this.baseUrl + "/templet/" + response.data.data.file);
            this.excelName = response.data.data.file;
          } else {
            window.luckysheet.create({
              showinfobar: false, // 标题部分信息
              container: "luckysheet",
              lang: "zh",
            });
            // this.$message.error(response.data.msg);
          }
        })
        .catch((err) => {
          console.log(err);
          this.$message.error("没有获取相关模板信息");
        });
    },
    // 导入文件
    loadExcel(evt) {
      const files = evt.target.files;
      if (files == null || files.length == 0) {
        alert("No files wait for import");
        return;
      }

      let name = files[0].name;
      let suffixArr = name.split("."),
        suffix = suffixArr[suffixArr.length - 1];
      if (suffix != "xlsx") {
        this.$message.error("Currently only supports the import of xlsx files");
        return;
      }
      console.log(files[0]);
      this.init(files[0], true);
    },

    async downloadExcel() {
      const workbook = exportExcel(luckysheet.getAllSheets(), "下载");
      const data = await workbook.xlsx.writeBuffer();
      const blob = new Blob([data], {
        type: "application/vnd.ms-excel;charset=utf-8",
      });
      const file = new File([blob], this.excelName, {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      let aTag = document.createElement("a"); //创建一个a标签
      aTag.download = file.name;
      let href = URL.createObjectURL(file); //获取url
      aTag.href = href;
      aTag.click();
      URL.revokeObjectURL(href); //释放url

      console.log(this.excelName, "this.excelName");
      let param = new FormData(); //创建form对象
      param.append("file", file);
      let config = {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        }, //这里是重点，需要和后台沟通好请求头，Content-Type不一定是这个值
      }; //添加请求头

      axios
        .post(`${this.baseUrl}/reporting/UpdateFile/`, param, config)
        .then((response) => {
          if (response.data.code === 20000) {
            this.$message.success("保存成功");
          }
          console.log(response.data);
        });
    },

    /**
     *
     * @param url 后端地址
     * @param flag 网络false/本地true
     */
    init(url, flag = false) {
      if (flag) {
        LuckyExcel.transformExcelToLucky(
          url,
          function (exportJson, luckysheetfile) {
            if (exportJson.sheets == null || exportJson.sheets.length == 0) {
              alert(
                "Failed to read the content of the excel file, currently does not support xls files!"
              );
              return;
            }

            window.luckysheet.destroy();
            window.luckysheet.create({
              container: "luckysheet", //luckysheet is the container id
              showinfobar: false,
              lang: "zh",
              data: exportJson.sheets,
              title: exportJson.info.name,
              userInfo: exportJson.info.name.creator,
            });
          },
          function (err) {
            console.log(1, err);
          }
        );
      } else {
        LuckyExcel.transformExcelToLuckyByUrl(
          url,
          this.excelName,
          (exportJson, luckysheetfile) => {
            console.log(exportJson);
            if (exportJson.sheets == null || exportJson.sheets.length == 0) {
              alert("读取excel文件内容失败，目前不支持xls文件！");
              return;
            }
            window.luckysheet.destroy();
            window.luckysheet.create({
              // container: "luckysheet", //luckysheet is the container id
              // showinfobar: false,
              // lang: "zh",
              // data: exportJson.sheets,
              // title: exportJson.info.name,
              // userInfo: exportJson.info.name.creator,

              container: "luckysheet", // luckysheet is the container id
              data: exportJson.sheets,
              title: exportJson.info.name,
              lang: "zh",
              userInfo: exportJson.info.name.creator,
              showtoolbarConfig: {
                print: false, // 隐藏插件内部打印按钮
              },
              showinfobar: false, // 显示头部返回标题栏
            });
          }
        );
      }
    },
  },
};
</script>
<style scoped>
.luck-sheet-box {
  width: 100%;
  position: relative;
  height: 84vh;
}

#luckysheet {
  margin: 0px;
  padding: 0px;
  position: absolute;
  width: 100%;
  left: 0px;
  top: 33px;
  bottom: 0px;
  height: 84vh;
}

#luckysheet > div:first-child {
  width: 100% !important;
  height: 100% !important;
}

#uploadBtn {
  font-size: 16px;
}

#tip {
  position: absolute;
  z-index: 1000000;
  left: 0px;
  top: 0px;
  bottom: 0px;
  right: 0px;
  background: rgba(255, 255, 255, 0.8);
  text-align: center;
  font-size: 40px;
  align-items: center;
  justify-content: center;
  display: flex;
}
</style>
