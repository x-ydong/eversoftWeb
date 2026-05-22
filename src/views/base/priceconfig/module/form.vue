<template>
  <el-dialog append-to-body :close-on-click-modal="false" :before-close="crud.cancelCU" :visible="crud.status.cu > 0"
    :title="crud.status.title" width="834px">
    <!-- :rules="rules" -->
    <el-form ref="form" :inline="true" :model="form" size="small" label-width="150px" style="height: 500px">
      <el-form-item label="基础类型">
        <el-select v-model="form.sysMaterialType" placeholder="请选择" style="width: 200px"
          @visible-change="querySysMaterialType($event)" @change="typeChange">
          <el-option v-for="item in sysMaterialTypes" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="物料类别" v-if="notCORRUGATED_STICKER">
        <treeselect ref="typesel" v-model="form.typeId" :options="materialTypes" style="width: 200px" placeholder="选择类型"
          @open="openTree" />
      </el-form-item>
      <el-form-item label="物料品牌" prop="brandId">
        <el-select ref="brandSelect" v-model="form.brandId" placeholder="请选择" clearable style="width: 200px" filterable
          :filter-method="
            (val) => {
              filter(val);
            }
          " @visible-change="queryBrand($event)">
          <el-option v-for="item in brandsCopy" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="物料克重" prop="sysMaterialType" v-if="notCORRUGATED_STICKER">
        <el-input v-model.trim="form.kg" style="width: 200px" @input="form.kg = form.kg.replace(/\s*/g, '')" />
      </el-form-item>
      <el-form-item label="物料规格" prop="levelId" v-if="notCORRUGATED_STICKER">
        <el-input v-model.trim="form.size" style="width: 200px" @input="form.size = form.size.replace(/\s*/g, '')" />
      </el-form-item>
      <el-form-item label="物料等级" prop="typeId" v-if="notCORRUGATED_STICKER">
        <el-select v-model="form.levelId" clearable placeholder="请选择" style="width: 200px"
          @visible-change="queryLevel($event)">
          <el-option v-for="item in levels" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>


      <el-form-item label="平方单价">
        <el-input v-model.trim.number="form.squarePrice" style="width: 200px;" @input="countPrice"
          :placeholder="sizeLabel === '尺寸' ? 'mm*mm' : 'mm'"
          @change="form.squarePrice = form.squarePrice.replace(/\s*/g, '')" />
      </el-form-item>

      <el-form-item label="物料名称" prop="materialName" notCORRUGATED_STICKER>
        <el-input v-model.trim="form.materialName" style="width: 200px"
          @input="form.size = form.size.replace(/\s*/g, '')" />
      </el-form-item>

      <el-form-item label="成本吨价" prop="name">
        <el-input @input="countTonsPrice('成本吨价', $event)" v-model.trim="form.costTons" style="width: 200px"
          type="number" />
      </el-form-item>
      <el-form-item label="报价吨价">
        <el-input v-model.trim="form.pricingTons" style="width: 200px" type="number"
          @input="countTonsPrice('报价吨价', $event)" @change="form.pricingTons = form.pricingTons.replace(/\s*/g, '')" />
      </el-form-item>
      <el-form-item label="成本单价" prop="size">
        <el-input v-model.trim="form.costPrice" style="width: 200px"
          @change="form.costPrice = form.costPrice.replace(/\s*/g, '')" />
      </el-form-item>
      <el-form-item label="报价单价">
        <el-input v-model.trim="form.pricingPrice" style="width: 200px"
          @change="form.pricingPrice = form.pricingPrice.replace(/\s*/g, '')" />
      </el-form-item>
      <!-- @input="form.costLing = form.costLing.replace(/\s*/g, '')" -->
      <el-form-item label="成本令价" v-if="ispzzKg">
        <el-input v-model.trim="form.costLing" style="width: 200px" type="number"
          @input="countOrderPrice('成本令价', $event)" />
      </el-form-item>
      <!-- @input="form.pricingLing = form.pricingLing.replace(/\s*/g, '')" -->
      <el-form-item label="报价令价" v-if="ispzzKg">
        <el-input v-model.trim="form.pricingLing" style="width: 200px" type="number"
          @input="countOrderPrice('报价令价', $event)" />
      </el-form-item>

      <!-- <el-form-item label="质检开关">
        <el-switch v-model.trim="form.qcChoose" style="width: 200px;" @input="form.qcChoose=form.qcChoose.replace(/\s*/g,'')" />
      </el-form-item> -->
      <!-- <div v-if="form.sysMaterialType !== 'CORRUGATED'">
        <el-form-item v-if="isCheckW" :label="wLabel" prop="weight">
          <el-input v-model.trim="form.weight" style="width: 200px;" @input="form.weight=form.weight.replace(/\s*/g,'')" />
        </el-form-item>
        <el-form-item v-if="!isCheckW" :label="wLabel">
          <el-input v-model.trim="form.weight" type="number" style="width: 200px;" @input="form.weight=form.weight.replace(/\s*/g,'')" />
        </el-form-item>
      </div>
      <el-form-item
        v-if="form.sysMaterialType !== 'CORRUGATED'"
        style="width:250px"
      /> -->
      <!-- <el-form-item v-else label="瓦别" prop="corrugatedId">
        <el-select
          v-model="form.corrugatedId"
          style="width:200px"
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
        style="width:250px"
      />
      <el-form-item v-else label="边损">
        <el-input
          v-model.trim="form.edgeDamage"
          readonly
          style="width:200px"
          @input="form.edgeDamage=form.edgeDamage.replace(/\s*/g,'')"
        />
      </el-form-item>
      <el-form-item
        v-if="form.sysMaterialType === 'CORRUGATED'"
        label="瓦层"
        prop="corrugatedLayers"
      >
        <el-input
          v-model.trim="form.corrugatedLayers"
          style="width:200px"
          @input="form.corrugatedLayers=form.corrugatedLayers.replace(/\s*/g,'')"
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
          style="width:200px"
          placeholder="请输入"
          @input="form.cutLength=form.cutLength.replace(/\s*/g,'')"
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
          style="width:200px"
          type="number"
          placeholder="请输入"
          @input="form.cutWidth=form.cutWidth.replace(/\s*/g,'')"
          @blur="sizeChange"
        />
      </el-form-item>
      <el-form-item
        v-if="form.sysMaterialType === 'CORRUGATED'"
        label="瓦楞尺寸"
        prop="corrugatedSize"
      >
        <el-input
          v-model.trim="form.corrugatedSize"
          style="width:200px"
          :placeholder="sizeLabel === '尺寸' ? 'mm*mm' : 'mm'"
          @input="form.corrugatedSize=form.corrugatedSize.replace(/\s*/g,'')"
          @blur="sizeChange"
        />
      </el-form-item> -->
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button type="text" @click="crud.cancelCU"> 取消 </el-button>
      <el-button :loading="crud.status.cu === 2" type="primary" @click="crud.submitCU">
        确认
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { accDiv, accMul } from '@/utils/math';
import { queryCorrugated } from "@/api/base/dict";
import Treeselect from "@riophae/vue-treeselect";
import crudMat from "@/api/base/nuclearvalence";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { LOAD_CHILDREN_OPTIONS } from "@riophae/vue-treeselect";
import CRUD, { form } from "@crud/crud";
import PinyinMatch from "pinyin-match"; // 拼音识别select下拉搜索
const defaultForm = {
  typeId: null, //物料类型
  id: null,
  pricingPrice: "", //报价单价
  sysMaterialType: "", //基础类型
  costLing: "", //	成本令价
  costPrice: "", //	成本单价
  costTons: "", //	成本吨价
  costZhang: "", //成本张价
  kg: "", //	物料克重
  levelId: "", //物料等级
  brandId: "", //物料品牌
  pricingTons: "", //	报价吨价
  size: "", //	物料规格
  squarePrice: "", //	平方单价
  type: "", //物料类型
  pricingLing: "", //报价令价
};
export default {
  mixins: [form(defaultForm)],
  components: { Treeselect },
  props: {
    levels: {
      type: Array,
      required: true,
    },
    sysMaterialTypes: {
      type: Array,
      required: true,
    },
    brands: {
      type: Array,
      required: true,
    },
  },
  data() {
    // const validWeight = (rules, value, callback) => {
    //   const reg = /^[1-9][0-9]*$/;
    //   if (value === null || value == "") {
    //     return callback();
    //   } else if (!reg.test(Number(value))) {
    //     return callback(new Error("克重必须为正整数"));
    //   } else {
    //     this.form.weight = new Number(value);
    //     return callback();
    //   }
    // };
    // const validCorrugatedLayers = (rules, value, callback) => {
    //   const reg = /^[1-9][0-9]*$/;
    //   if (value === null || value == "") {
    //     return callback();
    //   } else if (!reg.test(Number(value))) {
    //     return callback(new Error("瓦层必须为正整数"));
    //   } else {
    //     this.form.weight = new Number(value);
    //     return callback();
    //   }
    // };
    return {
      notCORRUGATED_STICKER: true,
      brandsCopy: [],
      materialTypes: [],
      wlTypes: [],

      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
      // rules: {
      //   name: [{ required: true, message: '请输入物料名称', trigger: 'blur' }],
      //   // code: [{ required: true, message: '请输入物料编号', trigger: 'blur' }],
      //   typeId: [
      //     { required: true, message: '请选择物料类型', trigger: 'blur' }
      //   ],
      //   sysMaterialType: [
      //     { required: true, message: '请选择物料类型', trigger: 'blur' }
      //   ],
      //   weight: [
      //     {
      //       required: true,
      //       validator: validWeight,
      //       trigger: 'blur'
      //     }
      //   ],
      //   corrugatedId: [
      //     { required: true, message: '请选择瓦别', trigger: 'blur' }
      //   ],
      //   unit: [{ required: true, message: '请输入物料单位', trigger: 'blur' }],
      //   size: [{ required: true, message: '请输入物料尺寸', trigger: 'blur' }],
      //   corrugatedLayers: [
      //     { required: true, message: '请输入瓦层', trigger: 'blur' },
      //     { validator: validCorrugatedLayers, trigger: 'blur' }
      //   ],
      //   corrugatedSize: [{ required: true, message: '请输入瓦楞尺寸', trigger: 'blur' }]
      // }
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
    wLabel() {
      let rst = "";
      this.form.sysMaterialType === "ROLL_PAPER" ||
        this.form.sysMaterialType === "STICKER" ||
        this.form.sysMaterialType === "SHEET_PAPER"
        ? (rst = "克重")
        : (rst = "重量");
      return rst;
    },
    // 只有平张纸才有 成本令价与报价令价
    ispzzKg() {
      return this.form.sysMaterialType == 'SHEET_PAPER' ? true : false
    }
  },
  watch: {
    brands: function (val) {
      this.brandsCopy = val;
    },
  },
  mounted() {
    this.loadTypes();
    this.getWlType();
  },
  methods: {
    [CRUD.HOOK.afterToCU](crud, form) {
      const sysMaterialType = ['CORRUGATED', 'STICKER']
      this.notCORRUGATED_STICKER = !sysMaterialType.includes(form.sysMaterialType)
      // console.log(this.form, , "thjis./sysMaterialTypes");
    },
    // 计算报价,成本吨价.成本.报价单价.
    countPrice() {
      //成本吨价
      let costTon = this.form.costTons || "";
      //报价吨价
      let pricingTons = this.form.pricingTons || "";
      // 平方单价
      let squarePrice = this.form.squarePrice || "";
      // 物料克重
      let kg = this.form.kg || "";
      // 物料规格
      let size = this.form.size || "";
      if (size != "") {
        let strArr = size.split('*')
        if (strArr.length === 2) {
          let length = strArr[0]
          let width = strArr[1]
          size = length * width
        }
      }
      if (this.form.sysMaterialType == 'CORRUGATED') {
        this.corrugated({ size, squarePrice }) // 瓦楞
        return
      }
      // --------------
      if (
        costTon == "" ||
        pricingTons == "" ||
        squarePrice == "" ||
        kg == "" ||
        size == ""
      ) {
        return;
      } else {
        let priceDecimal = localStorage.priceDecimal;
        //成本单价
        let tonPrice = (((costTon * 1 * kg * 1) / 1000000) * size * 1) / 1000000;
        //报价单价
        let pricingPrice = (squarePrice * 1 * size * 1) / 1000000;
        this.form.pricingPrice = pricingPrice.toFixed(priceDecimal);
        this.form.costPrice = tonPrice.toFixed(priceDecimal);
      }
    },
    // 输入吨价
    countTonsPrice(type, value) {
      switch (this.form.sysMaterialType) {
        case 'SHEET_PAPER':
          this.pzzKg(type, value)
          break;
        case 'ROLL_PAPER':
          this.rollCorrugated(type, value)
        case 'CORRUGATED_PAPER':
          this.rollCorrugated(type, value)
          break;
        default:
          // 不含税单价 = 含税单价 / (1 + (税率 / 100))
          // row.price = Number(
          //   accDiv(
          //     row.taxPrice,
          //     accAdd(1, accDiv(row.taxRate, 100)),
          //     this.priceDecimal
          //   )
          // );
          console.log(this.form.sysMaterialType)
      }
    },
    // 平张纸吨价计算
    pzzKg(type, value) {
      // 物料克重
      let kg = Number(this.form.kg);
      // 物料规格
      let size = this.form.size;
      if (size != "") {
        let strArr = size.split('*')
        if (strArr.length === 2) {
          let length = strArr[0]
          let width = strArr[1]
          size = length * width
        }
      }
      // 单价 = 克重 * 面积 / 1000000 / 1000000
      // 令价 = 成本单价 * 500
      if (type === '成本吨价') {
        // 成本单价
        this.form.costPrice = (Number(value) * kg * size / 1000000 / 1000000).toFixed(2)
        // 成本令价
        this.form.costLing = (this.form.costPrice * 500).toFixed(2)
      }
      if (type === '报价吨价') {
        // 报价单价
        this.form.pricingPrice = (Number(value) * kg * size / 1000000 / 1000000).toFixed(2)
        // 报价令价
        this.form.pricingLing = (this.form.pricingPrice * 500).toFixed(2)
      }
    },
    // 卷筒纸 楞纸 触发条件输入成本吨价 
    rollCorrugated(type, value) {
      if (type === '成本吨价') {
        this.form.costPrice = accDiv(Number(value), 1000, this.priceDecimal)
      }
      if (type === '报价吨价') {
        this.form.pricingPrice = accDiv(Number(value), 1000, this.priceDecimal)
      }
    },
    // 瓦楞
    corrugated({ size, squarePrice }) {  // 物料规格
      if (size) {
        // 平方米 = 长 * 宽 /1000000 * 数量
        const square = size / 1000000
        // 含税金额 = 平方价 * 平方米
        const taxAmount = Number(
          accMul(squarePrice, square, this.amountDecimal)
        );
        this.form.costPrice = taxAmount
        this.form.pricingPrice = taxAmount
      }
    },
    // 平张纸才有 输入令价
    countOrderPrice(type, value) {
      // 物料克重
      let kg = Number(this.form.kg);
      // 物料规格
      let size = this.form.size;
      if (size != "") {
        let strArr = size.split('*')
        if (strArr.length === 2) {
          let length = strArr[0]
          let width = strArr[1]
          size = length * width
        }
      }
      if (type === '成本令价') {
        // 成本单价
        this.form.costPrice = (this.form.costLing / 500).toFixed(2)
        // 成本吨价
        this.form.costTons = (this.form.costPrice * 1000000 * 1000000 / (kg * size)).toFixed(2)
      }
      if (type === '报价令价') {
        // 报价单价
        this.form.pricingPrice = (this.form.pricingLing / 500).toFixed(2)
        // 报价吨价
        this.form.pricingTons = (this.form.pricingPrice * 1000000 * 1000000 / (kg * size)).toFixed(2)
      }
      // 成本单价 = 成本令价 / 500
      // 成本吨价 = 成本单价 * 1000000 * 1000000 / （克重 * 面积）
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
    typeChange(e) {
      console.log(e)
      const sysMaterialType = ['CORRUGATED', 'STICKER']
      this.notCORRUGATED_STICKER = !sysMaterialType.includes(e)
    },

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
          const arr = data.children.filter((item) => item.enabled);
          if (arr.length > 0) {
            data.children = arr;
            data.children.forEach((item) => {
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
        res.data.content = res.data.content.filter((item) => item.enabled);
        res.data.content.forEach((item) => fn(item));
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
            data.children.forEach((item) => fn(item));
          }
        }
      }
      fn(data);
    },

    getWlType() {
      queryCorrugated().then((res) => {
        if (res.success) {
          this.wlTypes = res.data.content;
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
        this.brandsCopy = options.filter((item) => {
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
        arr.forEach((it) => {
          if (it.id === dom.dataset.id) {
            if (it.children && it.children instanceof Array) {
              if (!it.children.some((el) => el.enabled)) {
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
        _that.materialTypes.forEach((it) => {
          if (it.id === dom.dataset.id) {
            if (it.children && it.children instanceof Array) {
              console.log();

              if (!it.children.some((el) => el.enabled)) {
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
    },
  },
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
