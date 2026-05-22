<template>
  <el-dialog class="archive_select" append-to-body :close-on-click-modal="false" :before-close="beforeClose"
    :visible="dialogVisible" width="800px">
    <div class="cus_box">
      <div class="search_header flex">
        <treeselect v-model="materialQuery.typeId" :options="materialTypes" :load-options="loadTypes"
          style="width: 150px; display: inline-block" placeholder="选择类型" @select="selectDepart" />
        <el-input v-model="materialQuery.spec" clearable size="mini" placeholder="规格" style="width: 100px"
          @keyup.enter.native="queryMaterial(materialQuery)" />
        <el-input v-model="materialQuery.weight" clearable size="mini" placeholder="克重" style="width: 100px"
          @keyup.enter.native="queryMaterial(materialQuery)" />
        <el-input v-model="materialQuery.blurry" clearable size="mini" placeholder="关键字搜索" style="width: 150px"
          @keyup.enter.native="queryMaterial(materialQuery)" />
        <el-button size="mini" icon="el-icon-search" @click="queryMaterial(materialQuery)">查询</el-button>
        <rightTable style="height: 20px" />
      </div>
      <div class="cus_table">
        <el-table border highlight-current-row :data="materials" style="width: 100%"
          @current-change="handleCurrentChange" @cell-dblclick="submitSelect">
          <template v-for="(item, index) in tableColumn">
            <el-table-column :key="index" :width="item.width" :prop="item.field" :label="item.title" v-if="item.display"/>
          </template>
          <el-table-column v-permission="['admin', 'job:edit', 'job:del']" label="" width="130px" align="center"
            fixed="right">
            <template slot="header">
              <div class="unfoldColumn">
                <div>操作</div>
                <columnEditor :table-column="tableColumn" />
              </div>
            </template>
            <template slot-scope="scope">
              <div class="flex btn_option">
                <materialAddCopy :materialObj="scope.row" />
              </div>
            </template>
          </el-table-column>
          <!-- <el-table-column
            min-width="150px"
            prop="name"
            label="物料名称"
            align="center"
          />
          <el-table-column prop="size" label="规格" align="center" />
          <el-table-column prop="weight" label="克重" align="center" />
          <el-table-column prop="unit" label="单位" align="center" />
          <el-table-column prop="allStock" label="可用库存" align="center" />
          <el-table-column prop="thickness" label="厚度" align="center" />
          <el-table-column prop="brand" label="品牌" align="center" />
          <el-table-column
            v-permission="['admin', 'job:edit', 'job:del']"
            label="操作"
            width="100px"
            align="center"
            fixed="right"
          >
            <template slot-scope="scope">
              <div class="flex btn_option">
                <materialAddCopy :materialObj="scope.row" />
              </div>
            </template>
          </el-table-column> -->
        </el-table>
        <el-pagination small layout="prev, pager, next" :total="total" :page-size.sync="materialQuery.size"
          :current-page.sync="materialQuery.current" @current-change="pageChange" />
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitSelect">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
  import Treeselect from "@riophae/vue-treeselect";
  import "@riophae/vue-treeselect/dist/vue-treeselect.css";
  import {
    LOAD_CHILDREN_OPTIONS
  } from "@riophae/vue-treeselect";
  import {
    queryMatType,
    querySupMatType,
    queryBomMat
  } from "@/api/base/materialType";
  import {
    initData
  } from "@/api/data";
  import rightTable from "./materialAdd";
  import materialAddCopy from "./materialAddCopy";
  import {
    workMaterialSelect
  } from "@/api/production/workSheet";
  import columnEditor from "@/components/ColumnEditor";
  export default {
    name: "MaterialSelecter",
    components: {
      Treeselect,
      rightTable,
      materialAddCopy,
      columnEditor
    },
    props: {
      //  物料项目类型
      matType: {
        required: true,
      },
      // 裁切选择的纸张物料类型id
      materialTypeId: {
        default: null,
      },
    },
    data() {
      return {
        rules: {
          formulasname: [{
            required: true,
            message: "名称不能为空"
          }],
        },
        ruleForm: {
          value: "",
          formulasname: "",
        },
        dialogVisibles: false,
        // 用料选择的数据数据行下标
        index: null,
        dialogVisible: false,
        materialQuery: {
          current: 1,
          size: 10,
          typeId: "",
        },
        materials: [],
        atMaterials: "",
        selectedRow: {},
        total: null,
        materialTypes: [],
        tableName: "",
        row: {},
        partId: null,
        tableColumn: [],
      };
    },
    mounted() {},
    methods: {
      cancelSubmit() {
        this.dialogVisibles = false;
      },
      submitFormulas(formName) {
        this.dialogVisibles = false;
      },

      // 获取物料类别
      async getMaterialTypes() {
        const res = await queryMatType({
          enabled: true,
          workMaterial: this.matType
        });
        // queryMatType({
        //   enabled: true,
        //   workMaterial: this.matType
        // }).then((res) => {
        if (res.success) {
          this.materialTypes = res.data.content.map((obj) => {
            if (obj.leaf === false) {
              obj.children = null;
            }
            return obj;
          });
        }
        if(this.matType == 'CORRUGATED'){
          let item =  this.materialTypes.find(item=>item.name == "瓦楞")
          if (item && item != '') {
            this.$set(this.materialQuery, "typeId", item.id)
          }
        }
        // });
      },

      loadTypes({
        action,
        parentNode,
        callback
      }) {
        if (action === LOAD_CHILDREN_OPTIONS) {
          queryMatType({
            enabled: true,
            pid: parentNode.id
          }).then((res) => {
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
        this.atMaterials = val;
      },
      submitSelect() {
        this.$parent.getSelectMaterial(
          this.selectedRow,
          this.index,
          this.tableName,
          this.row,
          this.materialQuery.type,
          this.partId,
          this.atMaterials
        );
        this.dialogVisible = false;
      },

      openDialog(index, obj, tableName, row, isBom, type) {
        this.materials = [];
        this.getWorkMaterialSelect();
        console.log(index, obj, tableName, row, isBom, type, this.matType, "type");
        if (type) {
          this.$set(this.materialQuery, "type", type);
        } else {
          delete this.materialQuery.type;
        }
        if (obj.sysMaterialType) {
          this.$set(this.materialQuery, "sysMaterialType", obj.sysMaterialType);
        } else {
          delete this.materialQuery.sysMaterialType;
        }
        if (obj.partId) {
          this.partId = obj.partId;
        } else {
          this.partId = null;
        }
        this.tableName = tableName;
        this.index = index;
        this.row = {
          ...row
        };
        this.dialogVisible = true;
        this.materialTypes = [];

        this.$set(this.materialQuery, "spec", "");
        this.getMaterialTypes();
        if ((this.matType === "PAPER" || this.matType == 'CORRUGATED') && tableName === "matTable") {
          if(this.matType === "PAPER" ){
            this.$set(this.materialQuery, "typeId", obj.paperId);
          }
          this.$set(this.materialQuery, "weight", obj.paperWeight);
          if (obj.businessType != "PRESS" && obj.paperId) this.getSupMaterialTypes(obj.paperId);
        } else {
          this.$set(this.materialQuery, "typeId", undefined);
          this.$set(this.materialQuery, "weight", undefined);
        }
        this.$set(this.materialQuery, "blurry", null);
        isBom ? this.getBomMat() : this.queryMaterial(this.materialQuery);
      },

      beforeClose() {
        this.dialogVisible = false;
      },

      getBomMat() {
        queryBomMat().then((res) => {
          if (res.success) {
            this.materials = res.data.content.filter((item) => item.enabled);
            this.total = res.data.totalElements;
          }
        });
      },

      // 查询物料
      queryMaterial(query) {
        if (query.blurry === null || query.blurry === "") {
          query.blurry = undefined;
        } else if (query.weight === null || query.weight === "") {
          query.weight = undefined;
        }
        let params = {
          ...query
        };
        params.enabled = 1;
        const matUrl = "/base/material";
        initData(matUrl, params).then((res) => {
          if (res.success) {
            console.log("res", res);
            // this.materials = res.data.content;
            // this.total = 0;
            // this.total = res.data.totalElements;
            if (this.materialQuery.typeId === '' || !this.materialQuery.typeId) {
              this.$message.warning("请选择物料类型!");
              this.materials = []
              this.total = 0
            }else if (query.sysMaterialType) {
              this.materials = res.data.content.filter(item => item.enabled)
              this.total = res.data.totalElements
            }else{
              this.materials = res.data.content.filter(item => item.enabled)
              // debugger
              this.total = res.data.totalElements
            }

          }
        });
      },

      // 获取物料上下级类别
      getSupMaterialTypes(pid) {
        querySupMatType(pid).then((res) => {
          if (res.success) {
            const data = res.data.content;
            this.buildTypes(data);
            this.materialTypes = data;
          }
        });
      },

      buildTypes(data) {
        data.forEach((ele) => {
          if (ele.children) {
            this.buildTypes(ele.children);
          }
          if (ele.leaf === false && !ele.children) {
            ele.children = null;
          }
        });
      },

      handleCurrentChange(val) {
        if (val !== null) {
          this.selectedRow = {
            ...val
          };
        }
      },

      pageChange(val) {
        this.materialQuery.current = val;
        this.queryMaterial(this.materialQuery);
      },

      async getWorkMaterialSelect() {
        const res = await workMaterialSelect();
        console.log(res, "34rtg4f56");
        this.tableColumn = res.data.content;
      },
    },
  };
</script>

<style lang="scss" scoped>
  .unfoldColumn ::v-deep .comp_btn {
    top: -26px;
    right: 0;
    border: none;
  }

  .cus_table {
    margin-top: 10px;
  }

  .search_header {
    width: 96%;
    justify-content: space-between;
  }
</style>
<style>
  .vue-treeselect__placeholder,
  .vue-treeselect__single-value {
    line-height: 28px;
  }

  .vue-treeselect__control {
    height: 28px;
  }
</style>
