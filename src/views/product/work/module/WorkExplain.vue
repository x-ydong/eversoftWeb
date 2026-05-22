<template>
  <el-dialog
    title="工单说明"
    width="860px"
    :visible.sync="show"
    style="padding:10px;"
  >
    <el-button
      size="mini"
      type="success"
      @click="innerVisible = true"
      style="margin-bottom:10px"
    >
      编辑栏
    </el-button>

    <AdvancedForm
      ref="formUpper"
      :formName="'formUpper'"
      :configuration="add.configurationUpper"
      :deliveryButtonShow="add.buttonShow"
    />

    <div class="buttons-bar">
      <el-form ref="form" label-width="80px" inline :model="fromData">
        <el-form-item label="版次">
          <el-input
            size="mini"
            type="number"
            v-model="editionNumber[0]"
            style="width: 140px"
          >
            <span slot="append">年</span>
            <!-- <span slot="suffix">年</span> -->
          </el-input>
          <el-input
            size="mini"
            type="number"
            v-model="editionNumber[1]"
            style="width: 140px"
          >
            <span slot="append">月</span>
            <!-- <span slot="suffix">月</span> -->
          </el-input>
          <el-input
            size="mini"
            type="number"
            v-model="editionNumber[2]"
            style="width: 180px"
          >
            <span slot="prepend">第</span>
            <span slot="append">版</span>
            <!-- <span slot="prefix">第</span>
            <span slot="suffix">版</span> -->
          </el-input>
          <el-input
            size="mini"
            style="width: 200px"
            type="number"
            v-model="editionNumber[3]"
          >
            <span slot="prepend">第</span>
            <span slot="append">次印刷</span>
            <!-- <span slot="prefix">第</span>
            <span slot="suffix">次印刷</span> -->
          </el-input>
        </el-form-item>

        <el-form-item label="样本">
          <el-input size="mini" v-model="sampleGift[0]" style="width: 200px;">
            <!-- 由印数内 -->
            <!-- <template slot="prepend"
              >Http://</template
            > -->
            <span slot="prepend">由印数内</span>
            <span slot="append">册</span>
          </el-input>
          <el-input size="mini" v-model="sampleGift[1]" style="width: 200px;">
            <!-- 经营部 -->
            <span slot="prepend">经营部</span>
            <span slot="append">册</span>
            <!-- <span slot="prefix">经营</span>
            <span slot="suffix">册</span> -->
          </el-input>
          <el-input size="mini" v-model="sampleGift[2]" style="width: 200px;">
            <!-- 质检样书 -->
            <span slot="prepend">质检样书</span>
            <span slot="append">册</span>
            <!-- <span slot="prefix">质检</span>
            <span slot="suffix">册</span> -->
          </el-input>
        </el-form-item>
        <el-form-item label=" ">
          <el-input size="mini" v-model="sampleGift[3]" style="width: 200px;">
            <!-- 印制料 -->
            <span slot="prepend">印制料</span>
            <span slot="append">册</span>
            <!-- <span slot="prefix">印制</span>
            <span slot="suffix">册</span> -->
          </el-input>
        </el-form-item>

        <br />

        <el-form-item label="正文">
          <el-input size="mini" v-model="fromData.text" style="width: 180px">
            <span slot="prepend">胶彩</span>
            <span slot="append">色</span>
            <!-- <span slot="prefix">胶彩</span>
            <span slot="suffix">色</span> -->
          </el-input>
        </el-form-item>

        <el-form-item label="封面">
          <el-input size="mini" v-model="fromData.cover" style="width: 180px">
            <span slot="prepend">胶彩</span>
            <span slot="append">色</span>
            <!-- <span slot="prefix">胶彩</span>
            <span slot="suffix">色</span> -->
          </el-input>
        </el-form-item>
        <el-form-item label="封面二">
          <el-input
            size="mini"
            v-model="fromData.coverTwo"
            style="width: 180px"
          >
            <span slot="prepend">胶彩</span>
            <span slot="append">色</span>
            <!-- <span slot="prefix">胶彩</span>
            <span slot="suffix">色</span> -->
          </el-input>
        </el-form-item>
        <el-form-item label="封面三">
          <el-input
            size="mini"
            v-model="fromData.coverThree"
            style="width: 180px"
          >
            <span slot="prepend">胶彩</span>
            <span slot="append">色</span>
            <!-- <span slot="prefix">胶彩</span>
            <span slot="suffix">色</span> -->
          </el-input>
        </el-form-item>
        <el-form-item label="封面四">
          <el-input
            size="mini"
            v-model="fromData.coverFour"
            style="width: 180px"
          >
            <span slot="prepend">胶彩</span>
            <span slot="append">色</span>
            <!-- <span slot="prefix">胶彩</span>
            <span slot="suffix">色</span> -->
          </el-input>
        </el-form-item>

        <br />
        <el-form-item label="规格">
          <el-input
            size="mini"
            v-model="fromData.specification"
            style="width: 140px"
          >
          </el-input>
        </el-form-item>

        <el-form-item label="装订">
          <el-input size="mini" v-model="fromData.binding" style="width: 140px">
          </el-input>
        </el-form-item>

        <el-form-item label="订口">
          <el-input
            size="mini"
            v-model="fromData.bindingEdge"
            style="width: 140px"
          >
          </el-input>
        </el-form-item>

        <el-form-item label="封签">
          <el-input size="mini" v-model="seal[0]" style="width: 140px">
            <span slot="append">本/捆</span>
            <!-- <span slot="suffix">本/捆</span> -->
          </el-input>
          <el-input size="mini" v-model="seal[1]" style="width: 180px">
            <span slot="prepend">印</span>
            <span slot="append">个</span>
            <!-- <span slot="prefix">印</span>
            <span slot="suffix">个</span> -->
          </el-input>
        </el-form-item>
      </el-form>
    </div>

    <div style="display:flex;justify-content: right;">
      <el-button size="mini" type="primary" @click="save">保存</el-button>
    </div>

    <el-dialog width="50%" :visible.sync="innerVisible" append-to-body>
      <ColumnConfig :formData="configurationArr" @refresh="refresh" />
    </el-dialog>
  </el-dialog>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import AdvancedForm from "@/components/AdvancedForm";
import ColumnConfig from "@/components/ColumnConfig";
export default {
  components: {
    AdvancedForm,
    ColumnConfig
  },
  props: {
    showWorkExplain: {
      type: Boolean,
      required: true
    },
    fromData: {
      type: Object,
      required: true
    }
  },
  computed: {
    show: {
      get() {
        return this.showWorkExplain;
      },
      set(val) {
        this.$emit("update:showWorkExplain", val);
      }
    }
  },
  data() {
    return {
      innerVisible: false,
      configurationArr: [],
      add: {
        configurationUpperBak: [],
        configurationUpper: [],
        buttonShow: false
      },
      editionNumber: [0, 0, 0, 0],
      sampleGift: [0, 0, 0, 0],
      seal: [0, 0]
    };
  },
  mounted() {
    this.innerVisible = false;
    this.hanleLayoutData_add();

    this.$nextTick(() => {
      this.$refs["formUpper"].copyFromData(this.fromData);
      this.editionNumber = this.fromData.editionNumber.split(",");
      this.sampleGift = this.fromData.sampleGift.split(",");
      this.seal = this.fromData.seal.split(",");
    });
  },
  methods: {
    save() {
      const res = this.$refs["formUpper"].returnFormData();
      this.$emit(
        "workExplainFn",
        { ...this.fromData, ...res },
        {
          editionNumber: this.editionNumber,
          sampleGift: this.sampleGift,
          seal: this.seal
        }
      );
    },
    refresh() {
      this.innerVisible = false;
      this.hanleLayoutData_add();
    },
    async hanleLayoutData_add() {
      //原始数据
      const formDataUpperConfig = findConfig("998");
      //构造编辑列数组
      this.configurationArr = [formDataUpperConfig];
      //处理后数据(select数据+操作项添加)
      let formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      // 备份布局配置
      this.add.configurationUpperBak = JSON.parse(
        JSON.stringify(formDataUpperConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      await getSelectData(this.add.configurationUpper);
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep .el-dialog__body {
  padding: 5px 10px;
}

.buttons-bar {
  flex-direction: column;
  display: flex;
  background-color: #e2e0e1;
  border-radius: 3px;
  margin: 10px 0;
}
</style>
