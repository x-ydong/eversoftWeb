<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        @doSearch="doSearch"
        @doReset="doReset"
        :configuration="configuration"
        :configurationArr="configurationArr"
        :deliveryButtonData="buttonData"
        funType="search"
      />
      <AdvancedTable
        :configuration="tableConfiguration"
        :tableData="tableData"
        @queryTableData="getTableData"
        
        :tableHeight="550"
        :minHeight="550"
         @select="onTableSelect"
        @select_all="onAllTableSelect"
        ref="tabelRef"
        rowKey="reqDetailsId"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <u-table-column
            type="selection"
            width="55"
            :reserve-selection="true"
          />
        </template>
      </AdvancedTable>
    </div>
    <span class="dialog-footer">
      <el-button @click="() => this.$layer.close(layerid)">取 消</el-button>
      <el-button type="primary" @click="ChooseConfirm">确 定</el-button>
    </span>
  </div>
</template>

<script>
import {
  queryMatType,
  querySupMatType,
  queryBomMat,
} from "@/api/base/materialType";
import AdvancedForm from "@/components/AdvancedForm";
import AdvancedTable from "@/components/AdvancedTable";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import * as purchaseOrderApi from "@/api/purchase/order";
import bus from "@/utils/bus";
import { clearDuplication } from "@/utils";
export default {
  name: "Purchase",
  components: {
    AdvancedForm,
    AdvancedTable,
  },
  props: {
    //本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      formData: {},
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 220,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["SAVED", "REVIEWED"],
          },
        ],
      },
      emptyColumn: {
        visible: true,
      },
      tableData: {},
      pager: {
        current: 1,
        size: 10,
      },
      that: this,
      configurationArr: [],
      buttonData: [],
      selectData: [],
      allTableData:[]
    };
  },
  created() {
    this.hanleLayoutData();
    bus.$on("refresh", this.layoutRefresh);
  },
  destroyed() {
    bus.$off("refresh");
  },
  mounted() {
    // 得到configuration后再请求
    getSelectData(this.configuration);
    // this.getMaterialTypes()
  },

  methods: {
    /**
     * 编辑列后的更新
     */
    layoutRefresh() {
      this.hanleLayoutData();
      // 拿下拉数据
      getSelectData(this.configuration);
      // getSelectData(this.add.configurationLower)
      // 根据单据状态重新渲染
      this.getTableData();
    },

    /**
     * selectionChange
     */
    selectionChange(val) {
      this.selectData = val;
      // this.selectData.push(...val);
    },
        onTableSelect(val, row) {
      if (!this.selectData.length) {
        this.selectData.push(row);
      } else {
        let newArr = [];
        newArr = this.selectData.filter(
          (item) => row.reqDetailsId == item.reqDetailsId
        );
        if (!newArr.length) {
          this.selectData.push(row);
        } else {
          this.selectData = this.selectData.filter(
            (item) => row.reqDetailsId !== item.reqDetailsId
          );
        }
      }
      // this.selectData = val;
    },
    onAllTableSelect(val) {
      if (val.length) {
        val.forEach((item) => {
          this.selectData.push(item);
        });
      } else {
        this.allTableData.forEach((item) => {
          this.selectData = this.selectData.filter(
            (i) => i.reqDetailsId !== item.reqDetailsId
          );
        });
      }
      this.selectData = clearDuplication(this.selectData, "reqDetailsId");
    },
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = formData;
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {},
    /**
     * 获取table数据
     */
    getTableData(pager) {
      let params = Object.assign({}, pager, this.formData);
      purchaseOrderApi
        .purchaseOrderImportVo(params)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data;
            this.allTableData = res.data.content;
            this.$nextTick(() => {
              setTimeout(() => {
                if (this.tableData.content.length) {
                  this.tableData.content.forEach((item) => {
                    if (
                      this.selectData.find(
                        (it) => it.reqDetailsId === item.reqDetailsId
                      )
                    ) {
                      this.$refs[
                        "tabelRef"
                      ].$children[0].$children[0].$children[0].toggleRowSelection(
                        [{ row: item, selected: true }]
                      );
                    }
                  });
                }
              }, 0
              );
            });
          }
        })
        .catch(() => {});
    },
    /**
     * 自定义布局数据处理
     */
    async hanleLayoutData() {
      const res = await this.getMaterialTypes();
      // 获取查询表单配置数据
      let searchFromConfig = findConfig("23");
      // 获取查询表格配置数据
      let tableConfig = findConfig("24");
      //处理后数据(select数据+操作项添加)
      let searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig));
      let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));
      searchFromCopy.layoutDetailsDtos.forEach((item) => {
        if (item.inputType === "material_type") {
          item.dataSource = res;
        }
      });
      // tableConfigCopy.layoutDetailsDtos.push(this.tableOperate)
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = searchFromCopy.layoutDetailsDtos;
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos;
      this.configurationArr = [searchFromConfig, tableConfig];
      this.getTableData(this.pager);
      console.log(searchFromCopy, tableConfigCopy, "#$%123456", res);
    },
    // 获取物料类别
    async getMaterialTypes() {
      try {
        const res = await queryMatType({ enabled: true });
        if (res.success) {
          const materialTypes = res.data.content.map((obj) => {
            if (obj.leaf === false) {
              obj.children = null;
            }
            return obj;
          });
          return materialTypes || [];
        } else {
          return [];
        }
      } catch (error) {
        return [];
      }
    },
    /**
     * 选择确定
     */
    ChooseConfirm() {
      //判断是否选中
      if (this.selectData.length == 0) {
        this.$message.warning("未选中数据!");
      } else {
        bus.$emit(
          "selectPurchaseOrderData",
          clearDuplication(this.selectData, "reqDetailsId")
        );
        this.$layer.close(this.layerid);
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
}

.dialog-footer {
  float: right;
}
.dynamicForm{
  ::v-deep .table-th .el-table thead th {
    background-color: #fff !important;
    color: #686a6c !important;
    padding: 6px !important;
  }
}
</style>
