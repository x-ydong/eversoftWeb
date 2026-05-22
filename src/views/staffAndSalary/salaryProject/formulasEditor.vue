<template>
  <el-dialog
    :title="title"
    :visible.sync="formulasEditorVisable"
    width="60%"
    :before-close="handleClose"
  >
    <el-form :rules="rules" :model="ruleForm" ref="ruleForm">
      <el-row style="width: 75%; display: flex; flex-wrap: wrap">
        <el-col :span="8">
          <el-form-item
            label="项目名称"
            style="width: 190px"
            prop="formulasname"
            clearable
          >
            <el-input v-model="ruleForm.formulasname"></el-input>
          </el-form-item>
        </el-col>

        <el-col style="margin: 10px 0 10px 0">
          <el-form-item label="工资类型" prop="value" style="width: 190px">
            <el-select v-model="ruleForm.value" placeholder="请选择" clearable>
              <el-option
                v-for="item in optionses"
                :key="item.key"
                :label="item.label"
                :value="item.key"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <div>编辑公式</div>
      <div class="process-parameter">
        <el-button
          v-for="(item, index) in processParameter"
          :class="{ 'visited-item': currentItem === item }"
          class="item"
          :key="index"
          type="info"
          plain
          @click="activeItem(item)"
          >{{ item }}</el-button
        >
      </div>
      <codemirror
        v-model="formulas"
        :value="formulas"
        :options="options"
        class="code"
        @blur="onCmFocus"
      />
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button type="text" @click="cancelSubmit"> 取消 </el-button>
      <el-button type="primary" @click="submitFormulas('ruleForm')">
        保存
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import * as setFilesApi from "@/api/warehouse/salaryProject";
import "codemirror/lib/codemirror.css";
import "codemirror/theme/night.css";
import { codemirror } from "vue-codemirror"; // 一款功能爆炸的语法高亮插件
require("codemirror/mode/javascript/javascript.js");
export default {
  name: "FormulasEditor",
  components: { codemirror },
  props: {
    // eslint-disable-next-line vue/require-prop-types
    formulasData: {
      required: true,
    },
    // 参数提示
    // eslint-disable-next-line vue/require-prop-types
    processParameter: {
      required: true,
    },
  },
  data() {
    return {
      rules: {
        formulasname: [
          { required: true, message: "名称不能为空", pattern: "[^ \x22]+" },
        ],
        value: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
      },
      optionses: [], //下拉框
      ruleForm: {
        value: "",
        formulasname: "",
      },

      title: "",
      // 缓存所编辑公式的行列
      currentRow: {},
      currentColumn: {},
      formulasEditorVisable: false,
      formulas: "",
      options: {
        theme: "night", // 配置主题时要先引入对应的css  主题参考 https://blog.csdn.net/qq_41694291/article/details/106429772
        mode: { name: "javascript", json: true },
        lineNumbers: true,
      },
      // 当前点击的item
      currentItem: "",
      // 编辑时光标点击的位置
      cursorIdx: "",
    };
  },
  methods: {
    handleClose(done) {
      this.$confirm("当前公式未保存，确定退出？")
        .then((_) => {
          this.$refs["ruleForm"].clearValidate();
          done();
        })
        .catch((_) => {
          // this.$refs['ruleForm'].clearValidate();//如果按取消也清除提示的话去掉注释
        });
    },

    // 保存公式
    submitFormulas(formName) {
      // console.log(this.formulas,this.currentRow);
      if (this.formulas) {
        this.$refs[formName].rules.formulasname[0].required = true;
      } else {
        this.$refs[formName].rules.formulasname[0].required = false;
      }
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.formulas = this.formulas.replace(/\s+/g, "");
          this.$parent.setFormulas(
            this.formulas,
            this.currentRow,
            this.currentColumn,
            this.ruleForm.formulasname,
            this.ruleForm.value
          );
          this.formulasEditorVisable = false;
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    },

    // 取消公式编辑
    cancelSubmit() {
      this.$refs["ruleForm"].clearValidate();
      this.formulasEditorVisable = false;
    },

    wageType() {
      setFilesApi
        .wageType()
        .then((res) => {
          if (res.success) {
            this.optionses = res.data.content;
          } else {
            this.$message.error("获取信息失败");
          }
        })
        .catch(() => {});
    },
    initData(row, column) {
      this.wageType();
      // 保存当前行列对象
      this.ruleForm.value = row.wageTypeId ? row.wageTypeId : "";
      this.ruleForm.formulasname = row.title ? row.title : "";

      this.currentRow = row;
      this.currentColumn = column;
      this.formulasEditorVisable = true;
      this.formulasData === null ||
      this.formulasData === "" ||
      this.formulasData === undefined
        ? (this.formulas = " ")
        : (this.formulas = this.formulasData.toString());

      this.formulas = row.formula ? row.formula : "";
    },
    activeItem(item) {
      this.currentItem = item;

      this.formulas =
        this.cursorIdx === ""
          ? (this.formulas = this.formulas + item)
          : (this.formulas =
              this.formulas.slice(0, this.cursorIdx) +
              item +
              this.formulas.slice(this.cursorIdx));
      this.cursorIdx = "";
    },
    onCmFocus(p) {
      if (p.getCursor().sticky) {
        this.cursorIdx = p.getCursor().ch;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.process-parameter {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 5px 0;
  .haha {
    color: black;
    &:visited {
      color: red;
    }
  }
  .item {
    width: 105px;
    margin: 0 5px 5px 0;
    background-color: #f9f9fb;
    padding: 6px 5px;
    border: 1px solid #cccc;
    border-radius: 5px;
    text-align: center;
    &:hover {
      color: black;
      font-weight: 700;
    }
    &.visited-item {
      color: black;
      font-weight: 700;
    }
  }
}
</style>
