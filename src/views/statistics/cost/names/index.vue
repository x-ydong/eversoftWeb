<template>
  <div class="mainDiv">
    <div style="width: 100%">
      <el-row type="flex" justify="space-between">
        <el-col>
          <el-form
            :inline="true"
            :model="beginForm"
            label-width="100px"
            size="small"
            style="margin-top: 20px"
          >
            <el-form-item>
              <el-select
                v-model="beginForm.marital"
                placeholder="业务员"
                clearable
                filterable
                :filter-method="
                  val => {
                    filter(val);
                  }
                "
                @visible-change="val => handleVisibleChanges(val)"
              >
                <el-option
                  v-for="option in options"
                  :key="option.label"
                  :value="option.label"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>

            <el-form-item>
              <el-select
                v-model="beginForm.twomarital"
                placeholder="客户名称"
                clearable
                filterable
                :filter-method="
                  val => {
                    filter(val);
                  }
                "
                @visible-change="val => handleVisibleChange(val)"
              >
                <el-option
                  v-for="option in options"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="" prop="tel">
              <el-input
                v-model="beginForm.beginDate"
                placeholder="模糊搜素"
              ></el-input>
            </el-form-item>

            <el-form-item>
              <el-button type="success" @click="setFile" icon="el-icon-search"
                >搜素</el-button
              >
              <el-button
                type="warning"
                @click="downloadFile(excelData)"
                icon="el-icon-download"
                >导出</el-button
              >
              <!-- <el-button
                type="warning"
                @click="uploadFile()"
                icon="el-icon-upload"
                >导入</el-button
              > -->
              <el-button type="info" @click="time" icon="el-icon-upload2"
                >时间段</el-button
              >
            </el-form-item>
          </el-form>
        </el-col>
      </el-row>

      <el-row>
        <el-table
          :data="excelData"
          stripe
          style="width: 100%; margin-top: 10px"
        >
          <el-table-column label="序号" type="index" width="100">
          </el-table-column>
          <el-table-column prop="salesman" label="业务员" width="160">
          </el-table-column>
          <el-table-column prop="customerCount" label="客户个数" width="160">
          </el-table-column>
          <el-table-column prop="materialCount" label="成品个数">
          </el-table-column>
          <el-table-column prop="amount" label="积压总金额"> </el-table-column>
          <el-table-column
            v-for="option in source"
            :key="option.key"
            :label="option.label"
            :prop="option.prop"
          >
          </el-table-column>
        </el-table>
      </el-row>
    </div>
    <el-dialog :visible.sync="ashow" width="30%" height="30%" title="时间段">
      <div class="flex">
        <el-form>
          <el-form-item label="截止日期">
            <el-date-picker
              type="date"
              placeholder="选择日期"
              v-model="times.all"
              style="width: 100%"
              format="yyyy 年 MM 月 dd 日"
              value-format="yyyy-MM-dd"
            ></el-date-picker>
          </el-form-item>
          <el-form-item label="">
            <el-input style="width: 60px" v-model="times.one"></el-input
            ><span>—</span>
            <el-input style="width: 60px" v-model="times.two"></el-input
            ><span>—</span>
            <el-input style="width: 60px" v-model="times.three"></el-input
            ><span>—</span>
            <el-input style="width: 60px" v-model="times.four"></el-input
            ><span>天</span>
          </el-form-item>
        </el-form>
      </div>
      <div class="margintop">
        <el-button @click="quxiao">取消</el-button>
        <el-button type="primary" @click="guan">确定</el-button>
      </div>
    </el-dialog>
    <input
      type="file"
      @change="importFile(this)"
      id="imFile"
      style="display: none"
      accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
    />
    <a id="downlink"></a>
  </div>
</template>

<script>
// 引入xlsx
var XLSX = require("xlsx");
import * as setFilesApi from "@/api/inventory";
import PinyinMatch from "pinyin-match";
export default {
  data() {
    return {
      ashow: false,
      source: [],
      times: {
        one: "",
        two: "",
        three: "",
        four: "",
        all: ""
      },
      beginForm: {
        beginDate: "",
        marital: "",
        twomarital: ""
      },
      options: [],
      excelData: []
    };
  },
  methods: {
    handleVisibleChanges(v) {
      if (v == true) {
        this.options = [];
        this.salesman();
      }
      if (!v && Array.isArray(this.options)) {
        setTimeout(() => {
          this.options = this.optionsCopy;
        }, 500);
      }
    },
    /**
     * 表头select下拉框隐藏时恢复数据
     */
    handleVisibleChange(v) {
      if (v == true) {
        this.options = [];
        this.customer();
      }
      if (!v && Array.isArray(this.options)) {
        setTimeout(() => {
          this.options = this.optionsCopy;
        }, 500);
      }
    },
    customer() {
      setFilesApi
        .customer()
        .then(res => {
          if (res.success) {
            this.options = res.data.content;
            this.optionsCopy = JSON.parse(JSON.stringify(this.options));
          }
        })
        .catch(() => {});
    },
    salesman() {
      setFilesApi
        .salesman()
        .then(res => {
          if (res.success) {
            this.options = res.data.content;
            this.optionsCopy = JSON.parse(JSON.stringify(this.options));
          }
        })
        .catch(() => {});
    },
    /**
     * 表头 select 自定义过滤
     */
    filter(v) {
      if (v === null || v === "") {
        this.options = this.optionsCopy;
        return;
      }
      const options = this.options;
      if (Array.isArray(options)) {
        const copy = JSON.parse(JSON.stringify(this.optionsCopy));
        this.options = copy.filter(item => {
          // 如果直接包含输入值直接返回true
          if (item.label) {
            if (item.label.toUpperCase().indexOf(v.toUpperCase()) != -1) {
              return true;
            }
            // 输入值拼音d
            return PinyinMatch.match(item.label, v);
          }
        });
      }
    },
    uploadFile: function() {
      // 点击导入按钮
      this.imFile.click();
    },
    downloadFile: function(rs) {
      // 点击导出按钮
      let data = [{}];
      data = data.concat(rs);
      data[0] = {
        salesman: "业务员",
        customerCount: "客户个数",
        materialCount: "成品个数",
        amount: "积压总金额"
      };
      this.downloadExl(data, "成品名称筛选"); //excel名称
    },
    importFile: function() {
      // 导入excel
      this.fullscreenLoading = true;
      let obj = this.imFile;
      if (!obj.files) {
        this.fullscreenLoading = false;
        return;
      }
      var f = obj.files[0];
      var reader = new FileReader();
      let $t = this;
      reader.onload = function(e) {
        var data = e.target.result;
        if ($t.rABS) {
          $t.wb = XLSX.read(btoa(this.fixdata(data)), {
            // 手动转化
            type: "base64"
          });
        } else {
          $t.wb = XLSX.read(data, {
            type: "binary"
          });
        }
        let json = XLSX.utils.sheet_to_json($t.wb.Sheets[$t.wb.SheetNames[0]]);
        // console.log(typeof json);
        $t.dealFile($t.analyzeData(json)); // analyzeData: 解析导入数据
      };
      if (this.rABS) {
        reader.readAsArrayBuffer(f);
      } else {
        reader.readAsBinaryString(f);
      }
    },
    downloadExl: function(json, downName, type) {
      // 导出到excel
      let keyMap = []; // 获取键
      for (let k in json[0]) {
        keyMap.push(k);
      }
      console.info("keyMap", keyMap, json);
      let tmpdata = []; // 用来保存转换好的json
      json
        .map((v, i) =>
          keyMap.map((k, j) =>
            Object.assign(
              {},
              {
                v: v[k],
                position:
                  (j > 25 ? this.getCharCol(j) : String.fromCharCode(65 + j)) +
                  (i + 1)
              }
            )
          )
        )
        .reduce((prev, next) => prev.concat(next))
        .forEach(function(v) {
          tmpdata[v.position] = {
            v: v.v
          };
        });
      let outputPos = Object.keys(tmpdata); // 设置区域,比如表格从A1到D10
      let tmpWB = {
        SheetNames: ["mySheet"], // 保存的表标题
        Sheets: {
          mySheet: Object.assign(
            {},
            tmpdata, // 内容
            {
              "!ref": outputPos[0] + ":" + outputPos[outputPos.length - 1] // 设置填充区域
            }
          )
        }
      };
      let tmpDown = new Blob(
        [
          this.s2ab(
            XLSX.write(
              tmpWB,
              {
                bookType: type === undefined ? "xlsx" : type,
                bookSST: false,
                type: "binary"
              } // 这里的数据是用来定义导出的格式类型
            )
          )
        ],
        {
          type: ""
        }
      ); // 创建二进制对象写入转换好的字节流
      var href = URL.createObjectURL(tmpDown); // 创建对象超链接
      this.outFile.download = downName + ".xlsx"; // 下载名称
      this.outFile.href = href; // 绑定a标签
      this.outFile.click(); // 模拟点击实现下载
      setTimeout(function() {
        // 延时释放
        URL.revokeObjectURL(tmpDown); // 用URL.revokeObjectURL()来释放这个object URL
      }, 100);
    },
    analyzeData: function(data) {
      // 此处可以解析导入数据
      return data;
    },
    dealFile: function(data) {
      // 处理导入的数据
      console.log(data);
      this.imFile.value = "";
      this.fullscreenLoading = false;
      if (data.length <= 0) {
        this.errorDialog = true;
        this.errorMsg = "请导入正确信息";
      } else {
        this.excelData = data;
      }
    },
    s2ab: function(s) {
      // 字符串转字符流
      var buf = new ArrayBuffer(s.length);
      var view = new Uint8Array(buf);
      for (var i = 0; i !== s.length; ++i) {
        view[i] = s.charCodeAt(i) & 0xff;
      }
      return buf;
    },
    getCharCol: function(n) {
      // 将指定的自然数转换为26进制表示。映射关系：[0-25] -> [A-Z]。
      let s = "";
      let m = 0;
      while (n > 0) {
        m = (n % 26) + 1;
        s = String.fromCharCode(m + 64) + s;
        n = (n - m) / 26;
      }
      return s;
    },
    fixdata: function(data) {
      // 文件流转BinaryString
      var o = "";
      var l = 0;
      var w = 10240;
      for (; l < data.byteLength / w; ++l) {
        o += String.fromCharCode.apply(
          null,
          new Uint8Array(data.slice(l * w, l * w + w))
        );
      }
      o += String.fromCharCode.apply(null, new Uint8Array(data.slice(l * w)));
      return o;
    },
    //搜索
    setFile() {
      let param = {
        blurry: this.beginForm.beginDate,
        one: this.times.one,
        two: this.times.two,
        three: this.times.three,
        four: this.times.four,
        date: this.times.all,
        salesman: this.beginForm.marital,
        customerId: this.beginForm.twomarital
      };
      setFilesApi
        .getStockAgeMaterialVo(param)
        .then(res => {
          if (res.success) {
            this.excelData = res.data.content;
          }
        })
        .catch(() => {});
    },
    time() {
      this.ashow = true;
    },
    quxiao() {
      this.ashow = false;
    },
    guan() {
      this.source = [
        { key: 1, label: this.times.one + "天以内", prop: "one" },
        {
          key: 2,
          label: this.times.one + "到" + this.times.two + "天",
          prop: "two"
        },
        {
          key: 3,
          label: this.times.two + "到" + this.times.three + "天",
          prop: "three"
        },
        {
          key: 4,
          label: this.times.three + "到" + this.times.four + "天",
          prop: "four"
        },
        { key: 5, label: this.times.four + "天以上", prop: "five" }
      ];
      this.setFile();
      let source = JSON.stringify(this.source);
      localStorage.setItem("source", source);
      let fourtime = JSON.stringify({
        one: this.times.one,
        two: this.times.two,
        three: this.times.three,
        four: this.times.four,
        all: this.times.all
      });
      localStorage.setItem("fourtime", fourtime);

      this.ashow = false;
    }
  },
  mounted() {
    this.imFile = document.getElementById("imFile");
    this.outFile = document.getElementById("downlink");
    if (localStorage.getItem("source")) {
      this.source = JSON.parse(localStorage.getItem("source"));
      this.fourtime = JSON.parse(localStorage.getItem("fourtime"));
      this.times.one = this.fourtime.one;
      this.times.two = this.fourtime.two;
      this.times.three = this.fourtime.three;
      this.times.four = this.fourtime.four;
      var date = new Date();
      this.times.all =
        date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
    } else {
    }
    this.setFile();
  }
};
</script>

<style scoped>
.mainDiv {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  padding: 20px;
  height: 85vh;
}
.firstDiv {
  width: 180px;
  text-align: right;
  color: #999999;
  flex-shrink: 0;
  border: 1px solid #dcdfe6;
}
.bothSides {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
.flex {
  display: flex;
  align-items: center;
  justify-content: center;
}
.margintop {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-top: 50px;
}
</style>
