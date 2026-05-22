<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :before-close="crud.cancelCU"
    :visible="crud.status.cu > 0"
    :title="crud.status.title"
    width="834px"
  >
    <el-form
      ref="form"
      :inline="true"
      :model="form"
      :rules="rules"
      size="small"
      label-width="150px"
    >
      <el-form-item label="物料编号">
        <el-input
          v-model.trim="form.code"
          style="width: 200px"
          @input="form.code = form.code.replace(/\s*/g, '')"
        />
      </el-form-item>
      <el-form-item label="品牌" prop="brandId">
        <el-select
          ref="brandSelect"
          v-model="form.brandId"
          placeholder="请选择"
          clearable
          style="width: 200px"
          filterable
          :filter-method="
            val => {
              filter(val);
            }
          "
          @visible-change="queryBrand($event)"
        >
          <el-option
            v-for="item in brandsCopy"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="基础类型" prop="sysMaterialType">
        <el-select
          v-model="form.sysMaterialType"
          placeholder="请选择"
          style="width: 200px"
          @visible-change="querySysMaterialType($event)"
          @change="typeChange"
        >
          <el-option
            v-for="item in sysMaterialTypes"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="等级" prop="levelId">
        <el-select
          v-model="form.levelId"
          clearable
          placeholder="请选择"
          style="width: 200px"
          @visible-change="queryLevel($event)"
        >
          <el-option
            v-for="item in levels"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="物料类型" prop="typeId" :key="0">
        <treeselect
          ref="typesel"
          v-model="form.typeId"
          :options="materialTypes"
          style="width: 200px"
          placeholder="选择类型"
          @open="openTree"
        />
      </el-form-item>
      <el-form-item label="库存上限">
        <el-input
          v-model.trim="form.maxStock"
          style="width: 200px"
          @input="form.maxStock = form.maxStock.replace(/\s*/g, '')"
        />
      </el-form-item>
      <el-form-item label="物料名称" prop="name">
        <el-input
          type="textarea"
          style="width: 200px"
          v-model.trim="form.name"
          @input="form.name = form.name.replace(/\s*/g, '')"
          :autosize="{ minRows: 5 }"
        >
        </el-input>
        <!-- <el-input v-model.trim="form.name" style="width: 200px" @input="form.name = form.name.replace(/\s*/g, '')" /> -->
        <el-tooltip
          class="item"
          effect="dark"
          content="自动取名"
          placement="top-start"
        >
          <el-button style="margin-left: 10px" type="text" @click="autoComplete"
            ><i class="el-icon-edit"
          /></el-button>
        </el-tooltip>
      </el-form-item>
      <el-form-item label="库存下限" label-width="120px">
        <el-input
          v-model.trim="form.minStock"
          style="width: 200px"
          @input="form.minStock = form.minStock.replace(/\s*/g, '')"
        />
      </el-form-item>
      <el-form-item :label="sizeLabel" prop="size">
        <el-input
          v-model.trim="form.size"
          :placeholder="sizeLabel === '尺寸' ? 'mm*mm' : 'mm'"
          style="width: 200px"
          @input="form.size = form.size.replace(/\s*/g, '')"
        />
      </el-form-item>
      <el-form-item label="规格型号">
        <el-input
          v-model.trim="form.specificationModel"
          style="width: 200px"
          @input="
            form.specificationModel = form.specificationModel.replace(
              /\s*/g,
              ''
            )
          "
        />
      </el-form-item>
      <!-- 测试 -->
      <el-form-item label="客户料号">
        <el-input
          v-model.trim="form.customerMaterialCode"
          style="width: 200px"
          @input="
            form.customerMaterialCode = form.customerMaterialCode.replace(
              /\s*/g,
              ''
            )
          "
        />
      </el-form-item>
      <el-form-item label="纸张厚度">
        <el-input
          v-model.trim="form.thickness"
          style="width: 200px"
          @input="form.thickness = form.thickness.replace(/\s*/g, '')"
        />
      </el-form-item>
      <el-form-item label="税率">
        <el-input v-model="form.taxRate" style="width: 200px" />
      </el-form-item>
      <el-form-item label="限期值">
        <el-input v-model="form.within" style="width: 200px" />
      </el-form-item>
      <el-form-item label="单位" prop="unit" :key="4">
        <el-select
          v-model="form.unit"
          filterable
          allow-create
          default-first-option
          placeholder="请选择单位"
        >
          <el-option
            v-for="item in materialUnit"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <!-- <el-input v-model.trim="form.unit" style="width: 200px" @input="form.unit = form.unit.replace(/\s*/g, '')" /> -->
      </el-form-item>
      <el-form-item v-if="isUnit2" label="单位2" prop="unit2">
        <el-select
          v-model="form.unit2"
          filterable
          allow-create
          default-first-option
          placeholder="请选择单位"
        >
          <el-option
            v-for="item in materialUnit"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <!-- <el-input v-model.trim="form.unit2" style="width: 200px" @input="form.unit2 = form.unit2.replace(/\s*/g, '')" /> -->
      </el-form-item>
      <template v-if="form.sysMaterialType !== 'CORRUGATED'">
        <el-form-item v-if="isCheckW" :label="wLabel" prop="weight">
          <el-input
            v-model.trim="form.weight"
            style="width: 200px"
            @input="form.weight = form.weight.replace(/\s*/g, '')"
          />
        </el-form-item>
        <el-form-item v-if="!isCheckW" :label="wLabel">
          <el-input
            v-model.trim="form.weight"
            type="number"
            style="width: 200px"
            @input="form.weight = form.weight.replace(/\s*/g, '')"
          />
        </el-form-item>
      </template>

      <el-form-item label="默认仓库" prop="warehouseId">
        <el-select
          v-model="form.warehouseId"
          placeholder="请选择"
          clearable
          style="width: 200px"
          filterable
          :filter-method="
            val => {
              filter(val);
            }
          "
          @visible-change="handleWarehouseVisible($event)"
          @change="warehouseChange"
        >
          <el-option
            v-for="item in warehouse"
            :key="item.key"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="默认库位" prop="locationId">
        <el-select
          v-model="form.locationId"
          placeholder="请选择"
          clearable
          filterable
          :filter-method="
            val => {
              filter(val);
            }
          "
          style="width: 200px"
        >
          <el-option
            v-for="item in location"
            :key="item.key"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="换算单位">
        <el-select
          v-model="form.conversionUnit"
          filterable
          allow-create
          default-first-option
          placeholder="请选择单位"
        >
          <el-option
            v-for="item in materialUnit"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="换算系数">
        <el-input v-model.trim="form.conversionFactor" style="width: 200px" />
      </el-form-item>


      <el-form-item label="单价">
        <el-input v-model.trim="form.unitPrice" type="number" style="width: 200px" />
      </el-form-item>

      <el-form-item label="指导价">
        <el-input v-model.trim="form.guidePrice" type="number" style="width: 200px" />
      </el-form-item>

      <el-form-item label="批次开关">
        <el-switch
          v-model.trim="form.batchNoSwitch"
          style="width: 200px"
          @input="form.batchNoSwitch = form.batchNoSwitch.replace(/\s*/g, '')"
        />
      </el-form-item>
      <el-form-item label="质检开关">
        <el-switch
          v-model.trim="form.qcChoose"
          style="width: 200px"
          @input="form.qcChoose = form.qcChoose.replace(/\s*/g, '')"
        />
      </el-form-item>
      <el-form-item
        v-if="form.sysMaterialType !== 'CORRUGATED'"
        style="width: 250px"
      />
      <el-form-item v-else label="瓦别" :key="1" prop="corrugatedId">
        <el-select
          v-model="form.corrugatedId"
          style="width: 200px"
          placeholder="请选择"
          @visible-change="getWlType($event)"
        >
          <el-option
            v-for="item in wlTypes"
            :key="item.key"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        v-if="form.sysMaterialType !== 'CORRUGATED'"
        style="width: 250px"
      />
      <el-form-item v-else label="边损">
        <el-input
          v-model.trim="form.edgeDamage"
          readonly
          style="width: 200px"
          @input="form.edgeDamage = form.edgeDamage.replace(/\s*/g, '')"
        />
      </el-form-item>
      <el-form-item
        v-if="form.sysMaterialType === 'CORRUGATED'"
        label="瓦层"
        :key="2"
        prop="corrugatedLayers"
      >
        <el-input
          v-model.trim="form.corrugatedLayers"
          style="width: 200px"
          oninput="value=value.replace(/[^0-9]/g,'')"
        />
      </el-form-item>
      <el-form-item
        v-if="form.sysMaterialType === 'CORRUGATED'"
        label="长-"
        prop="cutLength"
      >
        <el-input
          v-model.trim="form.cutLength"
          type="number"
          style="width: 200px"
          placeholder="请输入"
          @input="form.cutLength = form.cutLength.replace(/\s*/g, '')"
          @blur="sizeChange"
        />
      </el-form-item>
      <el-form-item
        v-if="form.sysMaterialType === 'CORRUGATED'"
        label="宽-"
        prop="cutWidth"
      >
        <el-input
          v-model.trim="form.cutWidth"
          style="width: 200px"
          type="number"
          placeholder="请输入"
          @input="form.cutWidth = form.cutWidth.replace(/\s*/g, '')"
          @blur="sizeChange"
        />
      </el-form-item>
      <el-form-item
        v-if="form.sysMaterialType === 'CORRUGATED'"
        label="瓦楞尺寸"
        prop="corrugatedSize"
        :key="3"
      >
        <el-input
          v-model.trim="form.corrugatedSize"
          style="width: 200px"
          :placeholder="sizeLabel === '尺寸' ? 'mm*mm' : 'mm'"
          @input="form.corrugatedSize = form.corrugatedSize.replace(/\s*/g, '')"
          @blur="sizeChange"
        />
      </el-form-item>
      <el-form-item
        v-if="form.sysMaterialType === 'CORRUGATED'"
        label="耐破"
        prop="tolerate"
      >
        <el-input
          v-model="form.tolerate"
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item
        v-if="form.sysMaterialType === 'CORRUGATED'"
        label="边压"
        prop="edgePressure"
      >
        <el-input
          v-model="form.edgePressure"
          style="width: 200px"
        />
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="crud.cancelCU"> 取消 </el-button>
      <!-- crud.submitCU -->
      <el-button
        :loading="crud.status.cu === 2"
        type="primary"
        @click="handClick(crud)"
      >
        确认
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { queryCorrugated } from "@/api/base/dict";
import Treeselect from "@riophae/vue-treeselect";
import crudMat from "@/api/base/materialType";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { LOAD_CHILDREN_OPTIONS } from "@riophae/vue-treeselect";
import crudMaterial from "@/api/base/material";
import { form } from "@crud/crud";
import PinyinMatch from "pinyin-match"; // 拼音识别select下拉搜索
import bus from "@/utils/bus";
const defaultForm = {
  id: null,
  code: "",
  name: "",
  brandId: "", // 品牌id
  levelId: "", // 等级id
  size: "",
  sysMaterialType: "", // 基础类型
  typeId: null, // 物料类型
  enabled: true,
  unit: "", // 单位
  weight: "", // 克重
  conversionUnit: "",
  conversionFactor: "",
  unitPrice: "",
  guidePrice: "",

  specificationModel: "",
  customerMaterialCode: "",
  taxRate: "",
  within: "",
  batchNoSwitch: false,
  qcChoose: false,
  ctrlPrice: "",
  purPrice: "",
  companyPrice: "",
  lastPurPrice: "",
  corrugatedId: "",
  corrugatedLayers: ""
};
export default {
  mixins: [form(defaultForm)],
  components: { Treeselect },
  props: {
    levels: {
      type: Array,
      required: true
    },
    sysMaterialTypes: {
      type: Array,
      required: true
    },
    brands: {
      type: Array,
      required: true
    },
    warehouse: {
      type: Array,
      required: true
    },
    location: {
      type: Array,
      required: true
    },
    isModleAdd: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    const validWeight = (rules, value, callback) => {
      const reg = /^[0-9][0-9]*$/;
      if (value === null || value == "") {
        return callback();
      } else if (!reg.test(Number(value))) {
        return callback(new Error("克重必须为正整数"));
      } else {
        this.form.weight = new Number(value);
        return callback();
      }
    };
    const validCorrugatedLayers = (rules, value, callback) => {
      const reg = /^[0-9][0-9]*$/;
      if (value === null || value == "") {
        return callback();
      } else if (!reg.test(Number(value))) {
        return callback(new Error("瓦层必须为正整数"));
      } else {
        this.form.weight = new Number(value);
        return callback();
      }
    };
    return {
      brandsCopy: [],
      materialTypes: [],
      materialUnit: [],
      wlTypes: [],
      rules: {
        name: [{ required: true, message: "请输入物料名称", trigger: "blur" }],
        typeId: [
          { required: true, message: "请选择物料类型", trigger: ["blur","change"] }
        ],
        sysMaterialType: [
          { required: true, message: "请选择物料类型", trigger: "blur" }
        ],
        weight: [
          { required: true, message: "请输入", trigger: "blur" },
          {
            required: true,
            validator: validWeight,
            trigger: "blur"
          }
        ],
        corrugatedId: [
          { required: true, message: "请选择瓦别", trigger: ["blur","change"] }
        ],
        unit: [{ required: true, message: "请选择物料单位", trigger: ["blur","change"] }],
        size: [{ required: true, message: "请输入物料尺寸", trigger: "blur" }],
        corrugatedLayers: [{ required: true, message: "请输入瓦层", trigger: "blur" }],
        corrugatedSize: [
          { required: true, message: "请输入瓦楞尺寸", trigger: "blur" }
        ]
      }
      // 默认库位
      // location1: [],
    };
  },
  computed: {
    isCheckW() {
      let rst = "";
      this.form.sysMaterialType === "ROLL_PAPER" ||
      this.form.sysMaterialType === "STICKER" ||
      this.form.sysMaterialType === "SHEET_PAPER"
        ? (rst = true)
        : (rst = false);
      return rst;
    },
    sizeLabel() {
      let rst = "";
      this.form.sysMaterialType === "ROLL_PAPER" ||
      this.form.sysMaterialType === "STICKER"
        ? (rst = "门幅")
        : (rst = "尺寸");
      return rst;
    },
    isUnit2() {
      let rst = "";
      this.form.sysMaterialType === "SHEET_PAPER" ||
      this.form.sysMaterialType === "ROLL_PAPER" ||
      this.form.sysMaterialType === "ACCESSORIES" ||
      this.form.sysMaterialType === "STICKER"
        ? (rst = true)
        : (rst = false);
      return rst;
    },
    wLabel() {
      let rst = "";
      this.form.sysMaterialType === "ROLL_PAPER" ||
      this.form.sysMaterialType === "STICKER" ||
      this.form.sysMaterialType === "SHEET_PAPER"
        ? (rst = "克重")
        : (rst = "重量");
      return rst;
    }
  },
  watch: {
    brands: function(val) {
      this.brandsCopy = val;
    }
  },
  mounted() {
    this.loadTypes();
    this.getWlType();
    this.getMaterialUnit();
    bus.$on('refresh', this.refresh)
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off('refresh')
  },
  methods: {
    async handClick(crud) {
      if (!this.form.id && !this.form.code) {
        const res = await crudMaterial.add(this.form);
        if (res.success) {
          this.$message.success("复制添加成功");
          crud.cancelCU();
          this.$emit("refresh")
          if (this.isModleAdd) {
            // 将数据带回到父级页面
            this.$parent.submit(res.data.content);
          }
        }
      }else{
        crud.submitCU();
      }
    },
    refresh() {
      this.crud.cancelCU();
      this.$emit("refresh")
    },
    // 默认仓库
    handleWarehouseVisible() {
      this.$parent.warehouseVisible();
    },
    async warehouseChange(val) {
      console.log(val);
      this.$parent.locationChange(val);
    },

    damageCalc() {
      if (this.form.sysMaterialType === "CORRUGATED") {
        const rst = Number(this.form.cutLength) + Number(this.form.cutWidth);
        this.$set(this.form, "edgeDamage", rst);
      }
    },
    sizeChange() {
      if (
        this.form.corrugatedSize &&
        this.form.sysMaterialType === "CORRUGATED"
      ) {
        const arr = this.form.corrugatedSize.split("*");
        if (arr.length == 2) {
          const len = Number(arr[0]) - Number(this.form.cutLength);
          const w = Number(arr[1]) - Number(this.form.cutWidth);
          this.form.size = String(len) + "*" + String(w);
        }
      }
      this.damageCalc();
    },
    // 基础类型改变
    typeChange(e) {},

    autoComplete() {
      const weight = (this.form.weight !== "" ? this.form.weight : 0) + "g";
      const brand =
        this.form.brandId !== ""
          ? this.$refs.brandSelect.selected.currentLabel
          : "";
      const type =
        this.form.typeId !== ""
          ? this.$refs.typesel.selectedNodes[0].label
          : "";
      this.form.name = weight + brand + type + "";
    },

    async loadTypes() {
      // const res = await crudMat.queryMatType()
      const res = await crudMat.getMatTypeTree();
      function fn(data) {
        if (data.children && data.children.length > 0) {
          const arr = data.children.filter(item => item.enabled);
          if (arr.length > 0) {
            data.children = arr;
            data.children.forEach(item => {
              if (item.children && item.children.length > 0) fn(item);
            });
          } else {
            delete data.children;
          }
        }
      }
      if (res.success) {
        // this.materialTypes = res.data.content
        // this.materialTypes.forEach(item => this.loadSupTypes(item))
        res.data.content = res.data.content.filter(item => item.enabled);
        res.data.content.forEach(item => fn(item));
        this.materialTypes = res.data.content;
      }
    },
    loadSupTypes(data) {
      const _that = this;
      async function fn(data) {
        data.isDisabled = !data.enabled;
        if (data.hasChildren) {
          _that.$set(data, "children", []);
          const res = await crudMat.queryMatType({ pid: data.id });
          if (res.success) {
            data.children = res.data.content;
            data.children.forEach(item => fn(item));
          }
        }
      }
      fn(data);
    },

    getWlType() {
      queryCorrugated().then(res => {
        if (res.success) {
          this.wlTypes = res.data.content;
        }
      });
    },
    getMaterialUnit() {
      crudMaterial.materialUnit().then(res => {
        if (res.success) {
          this.materialUnit = res.data.content;
        }
      });
    },
    // 品牌筛选
    filter(v) {
      if (v === null || v === "") {
        this.$parent.getMaterialBrands();
        return;
      }
      const options = JSON.parse(JSON.stringify(this.brandsCopy));
      if (Array.isArray(options)) {
        this.brandsCopy = options.filter(item => {
          if (item.name.toUpperCase().indexOf(v.toUpperCase()) != -1) {
            return true;
          }
          // 输入值拼音d
          return PinyinMatch.match(item.name, v);
        });
      }
    },
    queryBrand() {
      this.$parent.getMaterialBrands();
    },

    querySysMaterialType() {
      this.$parent.getMaterialSysType();
    },

    queryLevel() {
      this.$parent.getMaterialLvs();
    },
    // 下拉框展开 隐藏禁用的 且子元素都隐藏了就隐藏箭头
    openTree() {
      const _that = this;

      function fn2(arr, dom) {
        arr.forEach(it => {
          if (it.id === dom.dataset.id) {
            if (it.children && it.children instanceof Array) {
              if (!it.children.some(el => el.enabled)) {
                dom.children[0].children[0].style.display = "none";
              }
            }
          } else {
            if (
              it.children &&
              it.children instanceof Array &&
              it.children.length > 0
            ) {
              fn2(it.children, dom);
            }
          }
        });
      }

      function fn(dom) {
        _that.materialTypes.forEach(it => {
          if (it.id === dom.dataset.id) {
            if (it.children && it.children instanceof Array) {
              console.log();

              if (!it.children.some(el => el.enabled)) {
                dom.children[0].children[0].style.display = "none";
              }
            }
          } else {
            if (
              it.children &&
              it.children instanceof Array &&
              it.children.length > 0
            ) {
              fn2(it.children, dom);
            }
          }
        });
      }

      // this.$nextTick(() => {
      //   console.log(this.$refs.typesel)
      //   let res = document.querySelectorAll('.vue-treeselect__option')
      //   res.forEach(dom => fn(dom))
      // })
    }
  }
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}

// ::v-deep .vue-treeselect__option--disabled {
//   display: none;
// }
</style>
