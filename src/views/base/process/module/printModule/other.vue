<template>
  <div class="other-set" v-if="tabName == 'other'">
    <div v-for="(item, index) in cuList" :key='`cu_${index}`'>
      <span>当客户类型为 
        <el-select
          :disabled="isChange == '2'"
          v-model="item.type"
          clearable placeholder="请选择"
          style="width: 60px;font-size: 10px"
          @visible-change="getCutomerList"
          @clear="cuTypeClear(index)"
        >
          <el-option
            v-for="option in customerTypeList"
            :key="option.id"
            :value="option.id"
            :label="option.name"
            @click.native="cuLabelClick(index, option.name)"
          />
        </el-select>时   </span>
      <span>印价*<el-input :readonly="isChange == '2'"  v-model="item.multiple" placeholder="请填写" style="width: 60px;font-size: 12px" />倍</span>
      <svg-icon v-show="index < 1  && isChange != '2'" icon-class="add" class-name="card-panel-icon" @click="addCu"/>
      <svg-icon v-show="index > 0  && isChange != '2'" icon-class="delete" class-name="card-panel-icon-delete" @click="deleteCu(item, index)"/>
    </div>
    <div v-for="(item, index) in proList" :key='`pro_${index}`'>
      <span>当产品类型为 
        <el-select
          :disabled="isChange == '2'"
          v-model="item.type"
          clearable
          placeholder="请选择"
          style="width: 60px;font-size: 12px"
          @visible-change="getProductList"
          @clear="proTypeClear(index)"
        >
          <el-option
            v-for="option in proTypeList"
            :key="option.id"
            :value="option.id"
            :label="option.label"
            @click.native="prLabelClick(index, option.label)"
          />
        </el-select>时   </span>
      <span>印价*<el-input :readonly="isChange == '2'"  v-model="item.multiple" placeholder="请填写" style="width: 60px;font-size: 12px" />倍</span>
      <svg-icon v-show="index < 1  && isChange != '2'" icon-class="add" class-name="card-panel-icon" @click="addPro"/>
      <svg-icon v-show="index > 0  && isChange != '2'" icon-class="delete" class-name="card-panel-icon-delete" @click="deletePro(item, index)"/>
    </div>
    <div v-for="(item, index) in paList" :key='`pa_${index}`'>
      <span>当纸张为 
        <el-select
          value-key="label"
          :disabled="isChange == '2'"
          v-model="item.paperType"
          clearable
          placeholder="请选择"
          style="width: 60px;font-size: 12px"
          @visible-change="getPaperList"
          @change="cutPaperChange"
        >
          <div class="select_header">
            <span>纸张类型</span>
            <span class="fr">克重</span>
          </div>
          <el-option
            :class="i == 0 ? 'first-li' : ''"
            v-for="(option, i) in paperList"
            :key="i"
            :value="option"
            :label="option.label"
          >
            <span class="fl">{{ option.materialType }}</span>
            <span
              class="fr"
              style="color: #8492a6; font-size: 12px"
            >{{ option.weight + "g" }}</span>
          </el-option>
        </el-select>时   </span>
      <span>印价*<el-input :readonly="isChange == '2'"  v-model="item.multiple" placeholder="请填写" style="width: 60px;font-size: 12px" />倍</span>
      <svg-icon v-show="index < 1  && isChange != '2'" icon-class="add" class-name="card-panel-icon" @click="addPa"/>
      <svg-icon v-show="index > 0  && isChange != '2'" icon-class="delete" class-name="card-panel-icon-delete" @click="deletePa(item, index)"/>
    </div>
    <div v-for="(item, index) in arList" :key='`ar_${index}`'>
      <span>当面积为 
        <el-select :disabled="isChange == '2'" v-model="item.type" clearable placeholder="请选择" style="width: 60px;font-size: 12px">
          <el-option
            v-for="option in symbolList"
            :key="option.value"
            :value="option.value"
            :label="option.label"
          />
        </el-select>
        <el-input
          :readonly="isChange == '2'"
          v-model="item.time"
          style="width: 60px;font-size: 12px"
          placeholder="请填写"
        />时   </span>
      <span>印价*<el-input :readonly="isChange == '2'"  v-model="item.multiple" placeholder="请填写" style="width: 60px;font-size: 12px" />倍</span>
      <svg-icon v-show="index < 1 && isChange != '2'" icon-class="add" class-name="card-panel-icon" @click="addAr"/>
      <svg-icon v-show="index > 0 && isChange != '2'" icon-class="delete" class-name="card-panel-icon-delete" @click="deleteAr(item, index)"/>
    </div>
    <div v-for="(item, index) in printCoList" :key='`print_${index}`'>
      <span>当印色为 
        <el-select :disabled="isChange == '2'" v-model="item.type" clearable placeholder="请选择" style="width: 60px;font-size: 12px">
          <el-option
            v-for="option in symbolList"
            :key="option.value"
            :value="option.value"
            :label="option.label"
          />
        </el-select>
        <el-input
          :readonly="isChange == '2'"
          v-model="item.time"
          style="width: 60px;font-size: 12px"
          placeholder="请填写"
        />时   </span>
      <span>印价*<el-input :readonly="isChange == '2'"  v-model="item.multiple" placeholder="请填写" style="width: 60px;font-size: 12px" />倍</span>
      <svg-icon v-show="index < 1 && isChange != '2'" icon-class="add" class-name="card-panel-icon" @click="addPrintCo"/>
      <svg-icon v-show="index > 0 && isChange != '2'" icon-class="delete" class-name="card-panel-icon-delete" @click="deletePrintCo(item, index)"/>
    </div>
    <div v-for="(item, index) in paWeList" :key='`paWe_${index}`'>
      <span>当纸张克重为 
        <el-select :disabled="isChange == '2'" v-model="item.type" clearable placeholder="请选择" style="width: 60px;font-size: 12px">
          <el-option
            v-for="option in symbolList"
            :key="option.value"
            :value="option.value"
            :label="option.label"
          />
        </el-select>
        <el-input
          :readonly="isChange == '2'"
          v-model="item.time"
          style="width: 60px;font-size: 12px"
          placeholder="请填写"
        />时   </span>
      <span>印价*<el-input :readonly="isChange == '2'"  v-model="item.multiple" placeholder="请填写" style="width: 60px;font-size: 12px" />倍</span>
      <svg-icon v-show="index < 1 && isChange != '2'" icon-class="add" class-name="card-panel-icon" @click="addpaWe"/>
      <svg-icon v-show="index > 0 && isChange != '2'" icon-class="delete" class-name="card-panel-icon-delete" @click="deletepaWe(item, index)"/>
    </div>
  </div>
</template>
<script>
import crudProces from "@/api/base/process";
export default {
  name: 'other',
  props: {
    tabName : {
      type: String,
      default: '',
    },
    isChange: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {
      // 客户类型
      cuList: [
        {
          classification: '客户',
          typeName: '',
          type: '',
          multiple: 0,
        }
      ],
      customerTypeList: [],
      // 产品类型
      proList: [
        {
          classification: '产品',
          typeName: '',
          type: '',
          multiple: 0,
        }
      ],
      proTypeList: [],
      // 纸张
      paList: [
        {
          classification: '纸张',
          paperType: {},
          multiple: 0,
        }
      ],
      paperList: [],
      // 纸张选择对应条数
      paperIndex: 0,
      // 面积
      arList: [
        {
          classification: '面积',
          type: '',
          time: '',
          multiple: 0,
        }
      ],
      symbolList: [
        {
          value: '==',
          label: '=',
        },
        {
          value: '>',
          label: '>',
        },
        {
          value: '<',
          label: '<',
        },
        {
          value: '>=',
          label: '>=',
        },
        {
          value: '<=',
          label: '<=',
        },
      ],
      // 印色
      printCoList: [
        {
          classification: '印色',
          type: '',
          time: '',
          multiple: 0,
        }
      ],
      // 纸张克重
      paWeList: [
        {
          classification: '纸张克重',
          type: '',
          time: '',
          multiple: 0,
        }
      ],
      otherIds: [],
    }
  },
  methods: {
    // 获取客户类型
    async getCutomerList() {
      const res = await crudProces.getCustomerType();
      if (res.success) {
        this.customerTypeList = res.data.content;
      }
    },
    cuLabelClick(index, name) {
      this.cuList[index].typeName = name;
    },
    cuTypeClear(index) {
      this.cuList[index].typeName = '';
    },
    // 获取产品类型
    async getProductList() {
      // 成品类型
      const res = await crudProces.getProductType('1714824704987910145');
      if (res.success) {
        this.proTypeList = res.data.content;
      }
    },
    prLabelClick(index, name) {
      this.proList[index].typeName = name;
    },
    proTypeClear(index) {
      this.proList[index].typeName = '';
    },
    // 获取纸张类型
    async getPaperList() {
      const res = await crudProces.getPaperType(null);
      if (res.success) {
        const list = res.data.content;
        let label = '';
        let materialName = '';
        let type = '';
        list.forEach(item => {
          label = item.weight + "g" + item.materialType;
          materialName = label;
          type = item.materialTypeId;
          this.$set(item, "label", label);
          this.$set(item, "materialName", materialName);
          this.$set(item, "type", type);
          // delete item.materialType;
          delete item.materialTypeId;
        });
        this.paperList = list;
      }
    },
    selectIndex(index) {
    },
    cutPaperChange(obj) {
    },
    openPreview(obj) {
      this.getCutomerList();
      this.getProductList();
      this.getPaperList();
      this.cuList = obj.cuList.length > 0 ? obj.cuList : [
        {
          classification: '客户',
          typeName: '',
          type: '',
          multiple: 0,
        }
      ];
      this.proList = obj.proList.length > 0 ? obj.proList : [
        {
          classification: '产品',
          typeName: '',
          type: '',
          multiple: 0,
        }
      ];
      this.paList = obj.paList.length > 0 ? obj.paList : [
        {
          classification: '纸张',
          paperType: {},
          multiple: 0,
        }
      ];
      this.arList = obj.arList.length > 0 ? obj.arList : [
        {
          classification: '面积',
          type: '',
          time: '',
          multiple: 0,
        }
      ];
      this.printCoList = obj.printCoList.length > 0 ? obj.printCoList : [
        {
          classification: '印色',
          type: '',
          time: '',
          multiple: 0,
        }
      ];
      this.paWeList = obj.paWeList.length > 0 ? obj.paWeList : [
        {
          classification: '纸张克重',
          type: '',
          time: '',
          multiple: 0,
       }
      ];
    },
    // 增加/删除客户类型
    addCu() {
      this.cuList.push({
        classification: '客户',
        typeName: '',
        type: '',
        multiple: 0,
      });
    },
    deleteCu(row, index) {
      if (row.id) {
        this.otherIds.push(row.id)
      }
      this.cuList.splice(index, 1);
    },
    // 增加/删除产品类型
    addPro() {
      this.proList.push({
        classification: '产品',
        typeName: '',
        type: '',
        multiple: 0,
      });
    },
    deletePro(row, index) {
      if (row.id) {
        this.otherIds.push(row.id)
      }
      this.proList.splice(index, 1);
    },
    // 增加/删除纸张
    addPa() {
      this.paList.push({
        classification: '纸张',
        paperType: {},
        multiple: 0,
      });
    },
    deletePa(row, index) {
      if (row.id) {
        this.otherIds.push(row.id)
      }
      this.paList.splice(index, 1);
    },
    // 增加/删除面积
    addAr() {
      this.arList.push({
        classification: '面积',
        type: '',
        time: '',
        multiple: 0,
      });
    },
    deleteAr(row, index) {
      if (row.id) {
        this.otherIds.push(row.id)
      }
      this.arList.splice(index, 1);
    },
    // 增加/删除印色
    addPrintCo() {
      this.printCoList.push({
        classification: '印色',
        type: '',
        time: '',
        multiple: 0,
      });
    },
    deletePrintCo(row, index) {
      if (row.id) {
        this.otherIds.push(row.id)
      }
      this.printCoList.splice(index, 1);
    },
    // 增加/删除纸张克重
    addpaWe() {
      this.paWeList.push({
        classification: '纸张克重',
        type: '',
        time: '',
        multiple: 0,
      });
    },
    deletepaWe(row, index) {
      if (row.id) {
        this.otherIds.push(row.id)
      }
      this.paWeList.splice(index, 1);
    },
  },
}
</script>
<style lang="scss" scoped>
.first-li {
  margin-top: 1.5rem;
}
.other-set {
  font-size: 12px;
  .card-panel-icon {
    font-size: 16px;
  }
  .card-panel-icon-delete {
    font-size: 18px;
  }
  div {
    margin-bottom: 10px;
  }
}

// 两列下拉框内容头部样式
.select_header {
  min-width: 120px;
  font-size: 12px;
  box-sizing: border-box;
  font-size: 14px;
  color: #888;
  position: fixed;
  z-index: 99;
  background: #fff;
  height: 1.9rem;
  line-height: 30px;
  border-bottom: 1px solid #ddd;
  margin-top: -6px;
  border-radius: 4px 4px 0 0;
  padding: 0 8px;
}
</style>