<template>
  <div v-if="crud.props.searchToggle">
    <date-range-picker v-model="query.gmtCreate" class="date-item" />
    <el-select
      v-model="query.enabled"
      clearable
      size="small"
      placeholder="状态"
      class="filter-item"
      style="width: 90px"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="请输入搜索内容"
      style="width: 200px;"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />

    <el-select
      v-model="query.brandId"
      placeholder="请选择品牌"
      clearable
      style="width: 200px"
      class="filter-item"
      filterable
      size="small"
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
    
    <el-input
      v-model="query.kg"
      clearable
      size="small"
      placeholder="请输入克重"
      style="width: 150px;"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    
    <rrOperation />
  </div>
</template>

<script>
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { LOAD_CHILDREN_OPTIONS } from "@riophae/vue-treeselect";
import { header } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import DateRangePicker from "@/components/DateRangePicker";
import crudMaterial from "@/api/base/material";
import PinyinMatch from "pinyin-match"; // 拼音识别select下拉搜索
import { queryMatType } from "@/api/base/materialType";
export default {
  components: { rrOperation, DateRangePicker, Treeselect },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true
    },
    sysMaterialTypes: {
      type: Array
    }
  },
  data() {
    return {
      // 状态选项
      options: [
        {
          value: 1,
          label: "启用"
        },
        {
          value: 0,
          label: "禁用"
        }
      ],
      materialBrands: [],
      brandsCopy: [],
      materialTypes: [],
      timeout: null
    };
  },

  mounted() {
    this.getMaterialTypes();
  },
  methods: {
    queryCus(e) {
      if (e) {
        this.$parent.getCustomerType();
      }
    },
    // 品牌筛选
    filter(v) {
      if (v === null || v === "") {
        this.queryBrand();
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
      crudMaterial.materialBrand().then(res => {
        if (res.success) {
          this.materialBrands = res.data.content;
          this.brandsCopy = res.data.content;
        }
      });
    },
    // 获取物料类别
    async getMaterialTypes() {
      queryMatType({
        enabled: true
      }).then(res => {
        if (res.success) {
          this.materialTypes = res.data.content.map(obj => {
            if (obj.leaf === false) {
              obj.children = null;
            }
            return obj;
          });
        }
      });
    },
    loadTypes({ action, parentNode, callback }) {
      if (action === LOAD_CHILDREN_OPTIONS) {
        queryMatType({
          enabled: true,
          pid: parentNode.id
        }).then(res => {
          parentNode.children = res.data.content.map(function(obj) {
            if (obj.hasChildren) {
              obj.children = null;
            }
            return obj;
          });
          setTimeout(() => {
            callback();
          }, 200);
        });
      }
    },
    selectDepart(val) {
      this.query.materialName = val.name;
    }
  }
};
</script>

<style>
.vue-treeselect__placeholder,
.vue-treeselect__single-value {
  line-height: 28px;
  color: #606266;
  font-size: inherit;
}

.vue-treeselect__control {
  height: 28px;
  color: #606266;
  font-size: inherit;
}
</style>
